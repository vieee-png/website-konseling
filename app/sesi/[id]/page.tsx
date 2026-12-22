import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Chat } from "@/components/chat";
import { EvaluationForm, NotesForm } from "@/components/forms";
import { Status } from "@/components/ui";
import { VideoRoom } from "@/components/video-room";
import { cancelByPsychologist } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { serviceName } from "@/lib/config";
import { getBooking, privateNotes, roomOpen } from "@/lib/data";
import { jam, rupiah, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Sesi konseling" };

function iceServers(): RTCIceServer[] {
  const { TURN_URL, TURN_USERNAME, TURN_CREDENTIAL } = process.env;
  const servers: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];
  if (TURN_URL) servers.push({ urls: TURN_URL, username: TURN_USERNAME, credential: TURN_CREDENTIAL });
  return servers;
}

export default async function Page({ params, searchParams }: PageProps<"/sesi/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/sesi/${id}`);
  const b = await getBooking(id, user);
  const psy = b.psy_user_id === user.id;
  if (b.status === "menunggu" && !psy) redirect(`/bayar/${id}`);
  const partner = psy ? b.client_name : b.psy_name;
  const talk = ["terkonfirmasi", "selesai"].includes(b.status);
  const done = b.status === "selesai";

  return (
    <div className="page">
      {(await searchParams).baru && b.status === "terkonfirmasi" && <p className="notice good" role="status">Jadwal Anda sudah terkonfirmasi. Halaman ini juga bisa dibuka dari dashboard.</p>}
      <div className="split"><h1>Sesi dengan {partner}</h1><Status s={b.status} /></div>
      <p className="lead">{tanggal(b.starts_at)}, {jam(b.starts_at)}</p>

      {done && !psy && (
        <section className="result">
          <h2>Hasil konseling</h2>
          <h3>Ringkasan sesi</h3><p className="pre">{b.summary}</p>
          {b.recommendation && <><h3>Rekomendasi tindak lanjut</h3><p className="pre">{b.recommendation}</p></>}
          {b.follow_up && <><h3>Sesi berikutnya</h3><p>Disarankan sekitar {tanggal(`${b.follow_up}T12:00:00+07:00`)}.</p></>}
          <div className="row"><Link className="btn accent" href={`/psikolog/${b.psy_slug}?layanan=${b.service}&mode=${b.mode}`}>Pesan sesi berikutnya</Link><Link className="btn ghost" href="/dashboard">Kembali ke dashboard</Link></div>
        </section>
      )}

      {b.status === "terkonfirmasi" && b.mode === "online" && (roomOpen(b)
        ? <VideoRoom id={id} caller={!psy} partner={partner} iceServers={iceServers()} />
        : <div className="empty"><p>Ruang konseling dibuka 15 menit sebelum jadwal. Muat ulang halaman ini saat waktunya tiba.</p></div>)}
      {b.status === "terkonfirmasi" && b.mode === "offline" && (
        <div className="empty"><p><strong>Pertemuan tatap muka</strong></p><p>{b.psy_address || "Tanyakan alamat praktik lewat chat."}</p></div>
      )}

      <div className="session">
        <div>
          {psy && talk && (
            <section>
              <h2>Catatan sesi</h2>
              <NotesForm id={id} done={done} privateNotes={await privateNotes(id)} summary={b.summary ?? ""} recommendation={b.recommendation ?? ""} followUp={b.follow_up ?? ""} />
            </section>
          )}
          {done && (b.rating ? (
            <section><h2>Penilaian sesi</h2><p><strong>{b.rating} dari 5</strong></p>{b.comment && <p className="pre">{b.comment}</p>}</section>
          ) : psy ? <p className="muted">Klien belum menilai sesi ini.</p> : <section><h2>Nilai sesi ini</h2><EvaluationForm id={id} /></section>)}
          <section>
            <h2>Detail pesanan</h2>
            <dl className="facts">
              <dt>Layanan</dt><dd>{serviceName(b.service)}, {b.mode === "online" ? "online" : "tatap muka"}</dd>
              <dt>Keluhan awal</dt><dd className="pre">{b.complaint}</dd>
              {psy && <><dt>Telepon klien</dt><dd>{b.client_phone || "Tidak diisi"}</dd></>}
              {b.pay_status && <><dt>Pembayaran</dt><dd>{rupiah(b.price)} lewat {b.pay_method} ({({ lunas: "lunas", perlu_refund: "menunggu pengembalian dana", refund: "dana sudah dikembalikan" } as Record<string, string>)[b.pay_status]}). Nomor {b.pay_reference}</dd></>}
            </dl>
            {psy && b.status === "terkonfirmasi" && (
              <details className="danger-zone"><summary>Batalkan sesi ini</summary>
                <p>Klien melihat sesi ini dibatalkan dan pembayarannya masuk daftar pengembalian dana admin. Kabari klien lewat chat dulu.</p>
                <form action={cancelByPsychologist}><input type="hidden" name="id" value={id} /><button className="btn danger">Ya, batalkan sesi</button></form></details>
            )}
            {!psy && b.status === "terkonfirmasi" && <p className="muted">Perlu mengubah atau membatalkan jadwal? Tulis di chat supaya psikolog bisa membantu.</p>}
          </section>
        </div>
        {talk && <Chat id={id} partner={partner} />}
      </div>
    </div>
  );
}
