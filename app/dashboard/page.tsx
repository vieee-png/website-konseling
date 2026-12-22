import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar, Status } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { serviceName } from "@/lib/config";
import { listBookings, type Booking } from "@/lib/data";
import { jam, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

function Row({ b, psy }: { b: Booking; psy: boolean }) {
  const name = psy ? b.client_name : b.psy_name;
  const [href, label] = b.status === "menunggu" && !psy ? [`/bayar/${b.id}`, "Bayar sekarang"]
    : b.status === "terkonfirmasi" ? [`/sesi/${b.id}`, "Buka sesi"]
    : b.status === "selesai" ? [`/sesi/${b.id}`, !psy && !b.rating ? "Lihat hasil dan nilai" : "Lihat hasil"] : ["", ""];
  return (
    <li className="booking">
      <Avatar name={name} />
      <div><strong>{name}</strong><p>{tanggal(b.starts_at)}, {jam(b.starts_at)}</p><p className="muted">{serviceName(b.service)}, {b.mode === "online" ? "online" : "tatap muka"}</p></div>
      <div className="booking-side"><Status s={b.status} />{href && <Link className="btn small" href={href}>{label}</Link>}</div>
    </li>
  );
}

export default async function Page() {
  const user = await requireUser("/dashboard");
  if (user.role === "admin") redirect("/admin");
  const psy = user.role === "psikolog";
  const all = await listBookings(user);
  const coming = all.filter((b) => ["menunggu", "terkonfirmasi"].includes(b.status));
  const past = all.filter((b) => !coming.includes(b)).reverse();
  return (
    <div className="page">
      <div className="split"><h1>Halo, {user.name}</h1>{psy ? <Link className="btn" href="/jadwal">Atur jadwal praktik</Link> : <Link className="btn accent" href="/psikolog">Buat janji konseling</Link>}</div>
      <h2>Sesi mendatang</h2>
      {coming.length ? <ul className="bookings">{coming.map((b) => <Row key={b.id} b={b} psy={psy} />)}</ul>
        : <div className="empty"><p>{psy ? "Belum ada sesi yang dipesan." : "Anda belum punya jadwal konseling."}</p>{!psy && <Link href="/psikolog">Cari psikolog yang cocok</Link>}</div>}
      <h2>Riwayat konseling</h2>
      {past.length ? <ul className="bookings">{past.map((b) => <Row key={b.id} b={b} psy={psy} />)}</ul> : <p className="muted">Sesi yang sudah selesai akan muncul di sini.</p>}
    </div>
  );
}
