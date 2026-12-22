import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PayForm } from "@/components/forms";
import { requireUser } from "@/lib/auth";
import { cancelUnpaid } from "@/lib/actions";
import { DEMO, serviceName } from "@/lib/config";
import { getBooking } from "@/lib/data";
import { jam, rupiah, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Pembayaran" };

export default async function Page({ params }: PageProps<"/bayar/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/bayar/${id}`);
  const b = await getBooking(id, user);
  if (b.client_id !== user.id) notFound();
  if (b.status === "kedaluwarsa") return <div className="page narrow"><h1>Batas waktu pembayaran sudah lewat</h1><p>Jam ini sudah dilepas supaya bisa dipesan orang lain.</p><p><Link className="btn" href={`/psikolog/${b.psy_slug}`}>Pilih jam lagi</Link></p></div>;
  if (b.status !== "menunggu") redirect(`/sesi/${id}`);
  return (
    <div className="page narrow">
      <h1>Pembayaran</h1>
      <dl className="facts">
        <dt>Psikolog</dt><dd>{b.psy_name}</dd>
        <dt>Layanan</dt><dd>{serviceName(b.service)}, {b.mode === "online" ? "online" : "tatap muka"}</dd>
        <dt>Jadwal</dt><dd>{tanggal(b.starts_at)}, {jam(b.starts_at)}</dd>
        <dt>Total</dt><dd><strong className="total">{rupiah(b.price)}</strong></dd>
      </dl>
      <p className="notice">Bayar sebelum {jam(b.hold_until!)}. Setelah itu jam ini dilepas.</p>
      <PayForm id={id} price={b.price} demo={DEMO} />
      <form action={cancelUnpaid}><input type="hidden" name="id" value={id} /><button className="link">Batalkan pesanan</button></form>
    </div>
  );
}
