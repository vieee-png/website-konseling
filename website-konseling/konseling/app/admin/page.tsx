import type { Metadata } from "next";
import { PsychologistForm } from "@/components/forms";
import { Avatar } from "@/components/ui";
import { markRefunded, toggleActive } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { allPsychologists, refundsDue } from "@/lib/data";
import { rupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Admin" };

export default async function Page() {
  await requireRole("admin");
  const [psychologists, refunds] = await Promise.all([allPsychologists(), refundsDue()]);
  return (
    <div className="page">
      <h1>Admin</h1>
      <p className="lead">Admin tidak bisa membuka keluhan, chat, atau catatan konseling.</p>
      <h2>Pengembalian dana</h2>
      {refunds.length ? <ul className="bookings">{refunds.map((r) => (
        <li key={r.booking_id} className="booking"><Avatar name={r.name} /><div><strong>{r.name}</strong><p>{rupiah(r.amount)} lewat {r.method}, nomor {r.reference}</p><p className="muted">{r.email}</p></div>
          <form action={markRefunded}><input type="hidden" name="id" value={r.booking_id} /><button className="btn small">Tandai sudah dikembalikan</button></form></li>
      ))}</ul> : <p className="muted">Tidak ada dana yang perlu dikembalikan.</p>}
      <h2>Psikolog</h2>
      <ul className="bookings">{psychologists.map((p) => (
        <li key={p.id} className="booking"><Avatar name={p.name} /><div><strong>{p.name}</strong><p>{p.is_sample ? "Profil contoh" : `Izin praktik ${p.license}`}</p><p className="muted">{p.active ? "Tampil di website" : "Disembunyikan"}</p></div>
          <form action={toggleActive}><input type="hidden" name="id" value={p.id} /><button className="btn ghost small">{p.active ? "Sembunyikan" : "Tampilkan"}</button></form></li>
      ))}</ul>
      <h2>Tambah psikolog</h2>
      <PsychologistForm />
    </div>
  );
}
