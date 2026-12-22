import Link from "next/link";
import type { Psychologist } from "@/lib/data";
import { serviceName, STATUS } from "@/lib/config";
import { initials, rupiah } from "@/lib/format";

export const Status = ({ s }: { s: string }) => <span className={`status ${s}`}>{STATUS[s] ?? s}</span>;

export const Avatar = ({ name, big }: { name: string; big?: boolean }) => {
  const tone = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 4;
  return <span className={`avatar t${tone}${big ? " big" : ""}`} aria-hidden="true">{initials(name)}</span>;
};

export const License = ({ p }: { p: Psychologist }) =>
  p.is_sample ? <span className="tag sample">Profil contoh</span>
    : p.license ? <span className="tag ok">Izin praktik {p.license}</span> : null;

export const Rating = ({ p }: { p: Psychologist }) =>
  p.reviews ? <>{p.rating!.toLocaleString("id-ID", { maximumFractionDigits: 1 })} dari 5 ({p.reviews} penilaian)</> : <>Belum ada penilaian</>;

export const modeList = (modes: string[]) => (modes.length > 1 ? "Online dan tatap muka" : modes[0] === "online" ? "Online" : "Tatap muka");

export function PsychologistCard({ p, query = "" }: { p: Psychologist; query?: string }) {
  return (
    <li className="psy">
      <Avatar name={p.name} />
      <div className="psy-main">
        <h3><Link href={`/psikolog/${p.slug}${query}`}>{p.name}</Link></h3>
        <p>{p.expertise.join(", ")}</p>
        <p className="muted">{p.experience_years} tahun pengalaman. {modeList(p.modes)}. <Rating p={p} /></p>
        <p className="muted">{p.services.map(serviceName).join(", ")}</p>
        <License p={p} />
      </div>
      <div className="psy-side"><strong>{rupiah(p.price)}</strong><span className="muted">per sesi 60 menit</span><Link className="btn small" href={`/psikolog/${p.slug}${query}`}>Lihat jadwal</Link></div>
    </li>
  );
}
