import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookingForm } from "@/components/forms";
import { Avatar } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { openSlots, psychologistBySlug } from "@/lib/data";
import { jam, rupiah, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Pesan sesi" };

export default async function Page({ params, searchParams }: PageProps<"/booking/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? sp[k] : "");
  const slot = pick("slot");
  const here = `/booking/${slug}?${new URLSearchParams({ slot, layanan: pick("layanan"), mode: pick("mode") })}`;

  const user = await currentUser();
  // Pilihan jam ikut terbawa melewati pendaftaran.
  if (!user) redirect(`/daftar?next=${encodeURIComponent(here)}`);

  const p = await psychologistBySlug(slug);
  if (user.role !== "klien") return <div className="page narrow"><h1>Pesan sesi</h1><p>Hanya akun klien yang bisa memesan sesi.</p></div>;
  if (!(await openSlots(p.id)).some((d) => d.slots.includes(slot)))
    return <div className="page narrow"><h1>Jam ini sudah tidak tersedia</h1><p>Pilih jam lain di jadwal {p.name}.</p><p><Link className="btn" href={`/psikolog/${slug}`}>Lihat jadwal</Link></p></div>;

  return (
    <div className="page narrow">
      <h1>Pesan sesi</h1>
      <div className="summary"><Avatar name={p.name} /><div><strong>{p.name}</strong><p>{tanggal(slot)}, {jam(slot)}</p><p className="muted">{rupiah(p.price)}. <Link href={`/psikolog/${slug}`}>Ganti jam</Link></p></div></div>
      <BookingForm slug={slug} slot={slot} services={p.services} modes={p.modes} address={p.address} price={p.price}
        service={p.services.includes(pick("layanan")) ? pick("layanan") : p.services[0]} mode={p.modes.includes(pick("mode")) ? pick("mode") : p.modes[0]} />
    </div>
  );
}
