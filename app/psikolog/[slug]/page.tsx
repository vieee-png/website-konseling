import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, License, modeList, Rating } from "@/components/ui";
import { serviceName } from "@/lib/config";
import { openSlots, psychologistBySlug } from "@/lib/data";
import { jam, rupiah, tanggalPendek } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/psikolog/[slug]">): Promise<Metadata> {
  return { title: (await psychologistBySlug((await params).slug)).name };
}

export default async function Page({ params, searchParams }: PageProps<"/psikolog/[slug]">) {
  const p = await psychologistBySlug((await params).slug);
  const sp = await searchParams;
  const days = await openSlots(p.id);
  const link = (slot: string) => {
    const query = new URLSearchParams({ slot });
    for (const k of ["layanan", "mode"]) if (typeof sp[k] === "string") query.set(k, sp[k]);
    return `/booking/${p.slug}?${query}`;
  };
  return (
    <div className="page profile">
      <div>
        <div className="who"><Avatar name={p.name} big /><div><h1>{p.name}</h1><p className="muted"><Rating p={p} /></p><License p={p} /></div></div>
        <p className="lead">{p.bio}</p>
        <dl className="facts">
          <dt>Keahlian</dt><dd>{p.expertise.join(", ")}</dd>
          <dt>Layanan</dt><dd>{p.services.map(serviceName).join(", ")}</dd>
          <dt>Pendidikan</dt><dd>{p.education.map((e) => <div key={e}>{e}</div>)}</dd>
          <dt>Pengalaman</dt><dd>{p.experience_years} tahun</dd>
          <dt>Pendekatan</dt><dd>{p.approach}</dd>
          <dt>Cara bertemu</dt><dd>{modeList(p.modes)}{p.address && <div>{p.address}</div>}</dd>
        </dl>
      </div>
      <section className="slots" aria-labelledby="jadwal">
        <div className="split"><h2 id="jadwal">Pilih jam</h2><strong>{rupiah(p.price)}</strong></div>
        <p className="muted">Jadwal kosong 14 hari ke depan, dalam WIB. Satu sesi 60 menit.</p>
        {days.length ? days.map((d) => (
          <div key={d.date} className="day"><h3>{tanggalPendek(`${d.date}T12:00:00+07:00`)}</h3>
            <div>{d.slots.map((s) => <Link key={s} href={link(s)} prefetch={false}>{jam(s).replace(" WIB", "")}</Link>)}</div></div>
        )) : <p>Belum ada jam kosong. <Link href="/psikolog">Lihat psikolog lain</Link></p>}
      </section>
    </div>
  );
}
