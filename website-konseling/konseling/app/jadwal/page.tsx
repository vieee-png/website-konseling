import type { Metadata } from "next";
import { ScheduleForm } from "@/components/forms";
import { requireRole } from "@/lib/auth";
import { availability, psychologistByUser } from "@/lib/data";

export const metadata: Metadata = { title: "Jadwal praktik" };

export default async function Page() {
  const user = await requireRole("psikolog");
  const p = await psychologistByUser(user.id);
  const rows = await availability(p.id);
  return (
    <div className="page">
      <h1>Jadwal praktik mingguan</h1>
      <p className="lead">Pilih jam mulai sesi yang bisa dipesan klien setiap minggu, dalam WIB.</p>
      <ScheduleForm slots={rows.map((r) => `${r.weekday}-${r.hour}`)} />
    </div>
  );
}
