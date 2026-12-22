import Link from "next/link";
import { ShadeTree } from "@/components/shade-tree";
import { PsychologistCard } from "@/components/ui";
import { SERVICES } from "@/lib/config";
import { listPsychologists } from "@/lib/data";

const STEPS = [
  ["Pilih psikolog", "Saring menurut layanan, lalu baca pendidikan, izin praktik, dan keahliannya."],
  ["Pesan jam yang kosong", "Buat akun, tulis keluhan awal, dan bayar. Jadwal ditahan 30 menit untuk Anda."],
  ["Jalani sesinya", "Bertemu lewat video call di website ini atau datang ke tempat praktik."],
  ["Simpan hasilnya", "Baca ringkasan dan saran tindak lanjut kapan saja di dashboard."],
];

export default async function Home() {
  const psychologists = (await listPsychologists()).slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Temukan psikolog yang cocok untuk cerita Anda</h1>
          <p>Lihat keahlian dan izin praktiknya, pilih jam yang kosong, lalu bicara lewat video call atau tatap muka.</p>
          <form action="/psikolog" className="finder">
            <label className="field"><span>Saya butuh</span>
              <select name="layanan" id="layanan">
                {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></label>
            <label className="field"><span>Bertemu secara</span>
              <select name="mode" id="mode"><option value="">Semua cara</option><option value="online">Online</option><option value="offline">Tatap muka</option></select></label>
            <button className="btn accent wide">Cari psikolog</button>
          </form>
        </div>
        <ShadeTree />
      </section>

      <section className="band">
        <h2>Layanan konseling</h2>
        <ul className="services">
          {SERVICES.map((s) => <li key={s.id}><Link href={`/psikolog?layanan=${s.id}`}><strong>{s.name}</strong><span>{s.desc}</span></Link></li>)}
        </ul>
      </section>

      <section className="band green">
        <h2>Dari mencari sampai selesai konseling</h2>
        <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><strong>{t}</strong><p>{d}</p></li>)}</ol>
      </section>

      <section className="band">
        <div className="split"><h2>Psikolog kami</h2><Link href="/psikolog">Lihat semua psikolog</Link></div>
        {psychologists.length ? <ul className="psys">{psychologists.map((p) => <PsychologistCard key={p.id} p={p} />)}</ul> : <p>Psikolog akan segera tersedia.</p>}
      </section>
    </>
  );
}
