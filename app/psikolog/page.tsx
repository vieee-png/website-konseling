import type { Metadata } from "next";
import Link from "next/link";
import { PsychologistCard } from "@/components/ui";
import { SERVICES } from "@/lib/config";
import { listPsychologists } from "@/lib/data";

export const metadata: Metadata = { title: "Cari psikolog" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Page({ searchParams }: PageProps<"/psikolog">) {
  const sp = await searchParams;
  const f = { layanan: one(sp.layanan), mode: one(sp.mode), cari: one(sp.cari) };
  const rows = await listPsychologists(f);
  const carry = new URLSearchParams(Object.entries({ layanan: f.layanan, mode: f.mode }).filter(([, v]) => v)).toString();
  return (
    <div className="page">
      <h1>Cari psikolog</h1>
      <form className="filters" key={JSON.stringify(f)}>
        <label className="field"><span>Layanan</span><select name="layanan" defaultValue={f.layanan}><option value="">Semua layanan</option>{SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label className="field"><span>Cara konseling</span><select name="mode" defaultValue={f.mode}><option value="">Semua</option><option value="online">Online</option><option value="offline">Tatap muka</option></select></label>
        <label className="field"><span>Masalah atau nama</span><input name="cari" defaultValue={f.cari} placeholder="Contoh: kecemasan" /></label>
        <button className="btn">Terapkan</button>
      </form>
      <p className="muted" role="status">{rows.length} psikolog ditemukan</p>
      {rows.length ? <ul className="psys">{rows.map((p) => <PsychologistCard key={p.id} p={p} query={carry && `?${carry}`} />)}</ul>
        : <div className="empty"><p>Belum ada psikolog yang sesuai dengan pilihan ini.</p><Link className="btn" href="/psikolog">Hapus semua pilihan</Link></div>}
    </div>
  );
}
