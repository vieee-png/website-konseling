import "server-only";
import { notFound } from "next/navigation";
import type { User } from "./auth";
import { DEMO, SESSION_MINUTES } from "./config";
import { q } from "./db";
import { isoDate } from "./format";

export type Psychologist = {
  id: string; user_id: string; slug: string; name: string; license: string; education: string[];
  experience_years: number; bio: string; approach: string; expertise: string[]; services: string[];
  modes: string[]; address: string; price: number; is_sample: boolean; active: boolean;
  rating: number | null; reviews: number;
};

const PSY = `select p.*, u.name,
  (select avg(e.rating)::float from evaluations e join bookings b on b.id=e.booking_id where b.psychologist_id=p.id) as rating,
  (select count(*)::int from evaluations e join bookings b on b.id=e.booking_id where b.psychologist_id=p.id) as reviews
  from psychologists p join users u on u.id=p.user_id`;

export const listPsychologists = (f: { layanan?: string; mode?: string; cari?: string } = {}) =>
  q<Psychologist>(
    `${PSY} where p.active
      and ($1::text is null or $1 = any(p.services))
      and ($2::text is null or $2 = any(p.modes))
      and ($3::text is null or position(lower($3) in lower(u.name || ' ' || p.bio || ' ' || array_to_string(p.expertise,' '))) > 0)
     order by p.experience_years desc`,
    [f.layanan || null, f.mode || null, f.cari?.trim() || null],
  );

export const allPsychologists = () => q<Psychologist>(`${PSY} order by u.name`);

export async function psychologistBySlug(slug: string) {
  const [p] = await q<Psychologist>(`${PSY} where p.slug=$1 and p.active`, [slug]);
  return p ?? notFound();
}

export async function psychologistByUser(userId: string) {
  const [p] = await q<Psychologist>(`${PSY} where p.user_id=$1`, [userId]);
  return p ?? notFound();
}

export const availability = (id: string) =>
  q<{ weekday: number; hour: number }>("select weekday, hour from availability where psychologist_id=$1 order by weekday, hour", [id]);

export const releaseExpired = () =>
  q("update bookings set status='kedaluwarsa' where status='menunggu' and hold_until < now()");

export type Day = { date: string; slots: string[] };

/** Slot kosong selama 14 hari ke depan, dalam ISO dengan zona WIB. */
export async function openSlots(psychologistId: string): Promise<Day[]> {
  await releaseExpired();
  const [hours, taken] = await Promise.all([
    availability(psychologistId),
    q<{ starts_at: Date }>(
      "select starts_at from bookings where psychologist_id=$1 and status in ('menunggu','terkonfirmasi','selesai') and starts_at > now()",
      [psychologistId],
    ),
  ]);
  const busy = new Set(taken.map((t) => new Date(t.starts_at).getTime()));
  const earliest = Date.now() + 60 * 60 * 1000;
  const days: Day[] = [];
  for (let i = 0; i < 14; i++) {
    const date = isoDate(new Date(Date.now() + i * 86400_000));
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const slots = hours
      .filter((h) => h.weekday === weekday)
      .map((h) => `${date}T${String(h.hour).padStart(2, "0")}:00:00+07:00`)
      .filter((s) => new Date(s).getTime() > earliest && !busy.has(new Date(s).getTime()));
    if (slots.length) days.push({ date, slots });
  }
  return days;
}

export type Booking = {
  id: string; client_id: string; psychologist_id: string; service: string; mode: "online" | "offline";
  starts_at: Date; complaint: string; price: number; status: string; hold_until: Date | null;
  client_name: string; client_phone: string; psy_name: string; psy_user_id: string; psy_slug: string; psy_address: string;
  pay_status: string | null; pay_method: string | null; pay_reference: string | null;
  summary: string | null; recommendation: string | null; follow_up: string | null; shared: boolean | null;
  rating: number | null; comment: string | null;
};

const BOOKING = `select b.*, c.name as client_name, c.phone as client_phone, pu.name as psy_name, pu.id as psy_user_id,
  p.slug as psy_slug, p.address as psy_address, y.status as pay_status, y.method as pay_method, y.reference as pay_reference,
  n.summary, n.recommendation, n.follow_up::text as follow_up, n.shared, e.rating, e.comment
  from bookings b join users c on c.id=b.client_id join psychologists p on p.id=b.psychologist_id
  join users pu on pu.id=p.user_id left join payments y on y.booking_id=b.id
  left join session_notes n on n.booking_id=b.id left join evaluations e on e.booking_id=b.id`;

/** Ringkasan yang belum dibagikan tidak pernah keluar ke klien. */
const hideDraft = (b: Booking, user: User): Booking =>
  user.id === b.psy_user_id || b.shared ? b : { ...b, summary: null, recommendation: null, follow_up: null };

export async function listBookings(user: User) {
  await releaseExpired();
  const rows = await q<Booking>(`${BOOKING} where b.client_id=$1 or pu.id=$1 order by b.starts_at`, [user.id]);
  return rows.map((b) => hideDraft(b, user));
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Mengembalikan booking hanya bila pengguna adalah klien atau psikolognya. */
export async function findBooking(id: string, user: User) {
  if (!UUID.test(id)) return null;
  await releaseExpired();
  const [b] = await q<Booking>(`${BOOKING} where b.id=$1 and (b.client_id=$2 or pu.id=$2)`, [id, user.id]);
  return b ? hideDraft(b, user) : null;
}

export async function getBooking(id: string, user: User) {
  return (await findBooking(id, user)) ?? notFound();
}

export async function privateNotes(bookingId: string) {
  const [n] = await q<{ private_notes: string }>("select private_notes from session_notes where booking_id=$1", [bookingId]);
  return n?.private_notes ?? "";
}

/** Ruang dibuka 15 menit sebelum jadwal sampai 30 menit setelah sesi berakhir. */
export function roomOpen(b: Pick<Booking, "starts_at" | "status">) {
  if (b.status !== "terkonfirmasi") return false;
  if (DEMO) return true;
  const start = new Date(b.starts_at).getTime();
  return Date.now() > start - 15 * 60_000 && Date.now() < start + (SESSION_MINUTES + 30) * 60_000;
}

export const refundsDue = () =>
  q<{ booking_id: string; amount: number; method: string; reference: string; name: string; email: string }>(
    `select y.booking_id, y.amount, y.method, y.reference, u.name, u.email from payments y
     join bookings b on b.id=y.booking_id join users u on u.id=b.client_id where y.status='perlu_refund' order by y.paid_at`,
  );
