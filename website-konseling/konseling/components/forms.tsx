"use client";

import Link from "next/link";
import { createContext, startTransition, useActionState, useContext, type ReactNode } from "react";
import type { FormState } from "@/lib/actions";
import * as actions from "@/lib/actions";
import { PAYMENT_METHODS, SERVICES, serviceName } from "@/lib/config";
import { WEEKDAYS, rupiah } from "@/lib/format";

const Pending = createContext(false);

/** Formulir yang tidak mengosongkan isian saat server mengembalikan pesan kesalahan. */
function Form({ use, children }: { use: [FormState, (f: FormData) => void, boolean]; children: ReactNode }) {
  const [state, action, pending] = use;
  return (
    <form className="stack" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      startTransition(() => action(data));
    }}>
      <Pending value={pending}>{children}</Pending>
      <Notice state={state} />
    </form>
  );
}

function Submit({ children, className = "btn", ...rest }: { children: ReactNode; className?: string; name?: string; value?: string }) {
  const pending = useContext(Pending);
  return <button className={className} disabled={pending} {...rest}>{pending ? "Sebentar…" : children}</button>;
}

function Notice({ state }: { state: FormState }) {
  if (state.error) return <p className="notice bad" role="alert">{state.error}</p>;
  if (state.ok) return <p className="notice good" role="status">{state.ok}</p>;
  return null;
}

type FieldProps = { label: string; name: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>;
function Field({ label, hint, ...p }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...p} aria-describedby={hint ? `${p.name}-hint` : undefined} />
      {hint && <small id={`${p.name}-hint`}>{hint}</small>}
    </label>
  );
}

function Area({ label, hint, ...p }: { label: string; name: string; hint?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea rows={4} {...p} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const form = useActionState(actions.register, {});
  return (
    <Form use={form}>
      <input type="hidden" name="next" value={next} />
      <Field label="Nama" name="name" autoComplete="name" required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Nomor telepon" name="phone" type="tel" autoComplete="tel" required placeholder="081234567890" />
      <Field label="Kata sandi" name="password" type="password" autoComplete="new-password" required minLength={8} hint="Minimal 8 karakter." />
      <label className="check">
        <input type="checkbox" name="consent" required />
        <span>Saya menyetujui <Link href="/privasi" target="_blank">kebijakan privasi</Link>, termasuk pemrosesan keluhan dan catatan konseling saya untuk keperluan layanan.</span>
      </label>
      <Submit className="btn wide">Buat akun</Submit>
      <p className="muted">Sudah punya akun? <Link href={`/masuk?next=${encodeURIComponent(next)}`}>Masuk</Link></p>
    </Form>
  );
}

export function LoginForm({ next, demo }: { next: string; demo: boolean }) {
  const form = useActionState(actions.login, {});
  return (
    <>
      <Form use={form}>
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Kata sandi" name="password" type="password" autoComplete="current-password" required />
        <Submit className="btn wide">Masuk</Submit>
        <p className="muted">Belum punya akun? <Link href={`/daftar?next=${encodeURIComponent(next)}`}>Daftar</Link></p>
      </Form>
      {demo && (
        <div className="demo-box">
          <strong>Akun demo</strong>
          <p>klien@demo.test, ratna@demo.test (psikolog), admin@demo.test. {process.env.NODE_ENV === "development" ? "Kata sandinya tampil di terminal saat Anda menjalankan npm run dev." : "Minta kata sandinya kepada pengelola website."}</p>
        </div>
      )}
    </>
  );
}

export function BookingForm(p: { slug: string; slot: string; services: string[]; modes: string[]; service: string; mode: string; address: string; price: number }) {
  const form = useActionState(actions.createBooking, {});
  return (
    <Form use={form}>
      <input type="hidden" name="slug" value={p.slug} />
      <input type="hidden" name="slot" value={p.slot} />
      <fieldset className="choices">
        <legend>Layanan</legend>
        {p.services.map((s) => (
          <label key={s} className="choice"><input type="radio" name="service" value={s} required defaultChecked={p.service === s} /><span>{serviceName(s)}</span></label>
        ))}
      </fieldset>
      <fieldset className="choices">
        <legend>Cara konseling</legend>
        {p.modes.map((m) => (
          <label key={m} className="choice"><input type="radio" name="mode" value={m} required defaultChecked={p.mode === m} />
            <span>{m === "online" ? "Online lewat video call" : "Tatap muka"}{m === "offline" && <small>{p.address}</small>}</span></label>
        ))}
      </fieldset>
      <Area label="Keluhan awal" name="complaint" required minLength={10} maxLength={2000} rows={6}
        hint="Apa yang sedang Anda rasakan, dan sejak kapan? Isian ini dibaca oleh psikolog yang Anda pilih." />
      <Submit className="btn wide">{p.price ? `Lanjut ke pembayaran ${rupiah(p.price)}` : "Pesan sesi"}</Submit>
    </Form>
  );
}

export function PayForm({ id, price, demo }: { id: string; price: number; demo: boolean }) {
  const form = useActionState(actions.pay, {});
  return (
    <Form use={form}>
      <input type="hidden" name="id" value={id} />
      <fieldset className="choices">
        <legend>Metode pembayaran</legend>
        {PAYMENT_METHODS.map((m, i) => (
          <label key={m} className="choice"><input type="radio" name="method" value={m} defaultChecked={i === 0} /><span>{m}</span></label>
        ))}
      </fieldset>
      {demo
        ? <p className="notice">Ini simulasi. Tidak ada uang yang ditagih.</p>
        : <p className="notice bad">Pembayaran online belum diaktifkan. Hubungkan payment gateway terlebih dahulu.</p>}
      {demo && <Submit className="btn wide">Bayar {rupiah(price)} (simulasi)</Submit>}
    </Form>
  );
}

export function EvaluationForm({ id }: { id: string }) {
  const form = useActionState(actions.evaluate, {});
  return (
    <Form use={form}>
      <input type="hidden" name="id" value={id} />
      <fieldset className="choices rating">
        <legend>Seberapa puas Anda dengan sesi ini?</legend>
        {["Tidak puas", "Kurang puas", "Cukup", "Puas", "Sangat puas"].map((t, i) => (
          <label key={t} className="choice"><input type="radio" name="rating" value={i + 1} required /><span>{t}</span></label>
        ))}
      </fieldset>
      <Area label="Komentar (opsional)" name="comment" maxLength={1000} rows={3} hint="Komentar hanya dibaca psikolog Anda. Nilai masuk ke rata-rata di profil." />
      <Submit>Kirim penilaian</Submit>
    </Form>
  );
}

export function NotesForm(p: { id: string; done: boolean; privateNotes: string; summary: string; recommendation: string; followUp: string }) {
  const form = useActionState(actions.saveNotes, {});
  return (
    <Form use={form}>
      <input type="hidden" name="id" value={p.id} />
      <Area label="Catatan asesmen (hanya untuk Anda)" name="private_notes" defaultValue={p.privateNotes} rows={5} hint="Klien tidak pernah melihat bagian ini." />
      <Area label="Ringkasan untuk klien" name="summary" defaultValue={p.summary} rows={4} />
      <Area label="Rekomendasi tindak lanjut" name="recommendation" defaultValue={p.recommendation} rows={3} />
      <Field label="Saran tanggal sesi berikutnya (opsional)" name="follow_up" type="date" defaultValue={p.followUp} />
      <div className="row">
        {!p.done && <Submit name="intent" value="selesai">Selesaikan dan bagikan ke klien</Submit>}
        <Submit name="intent" value="simpan" className={p.done ? "btn" : "btn ghost"}>{p.done ? "Simpan perubahan" : "Simpan draf"}</Submit>
      </div>
    </Form>
  );
}

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8);

export function ScheduleForm({ slots }: { slots: string[] }) {
  const form = useActionState(actions.saveSchedule, {});
  return (
    <Form use={form}>
      <div className="week">
        {ORDER.map((d) => (
          <fieldset key={d}>
            <legend>{WEEKDAYS[d]}</legend>
            <div className="hours">
              {HOURS.map((h) => (
                <label key={h} className="hour"><input type="checkbox" name="slot" value={`${d}-${h}`} defaultChecked={slots.includes(`${d}-${h}`)} /><span>{String(h).padStart(2, "0")}.00</span></label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div><Submit>Simpan jadwal</Submit></div>
    </Form>
  );
}

export function PsychologistForm() {
  const form = useActionState(actions.addPsychologist, {});
  return (
    <Form use={form}>
      <div className="two">
        <Field label="Nama" name="name" required />
        <Field label="Nomor izin praktik" name="license" required hint="Periksa keasliannya sebelum menambahkan." />
        <Field label="Email untuk masuk" name="email" type="email" required />
        <Field label="Kata sandi awal" name="password" type="password" autoComplete="new-password" required minLength={8} />
        <Field label="Pengalaman (tahun)" name="years" type="number" min={0} max={70} required />
        <Field label="Tarif per sesi (Rp)" name="price" type="number" min={0} required hint="Isi 0 untuk sesi gratis." />
      </div>
      <Area label="Pendidikan" name="education" rows={2} hint="Satu gelar per baris." />
      <Field label="Bidang keahlian" name="expertise" hint="Pisahkan dengan koma. Contoh: Kecemasan, Duka." />
      <Area label="Tentang psikolog" name="bio" rows={3} />
      <Field label="Pendekatan" name="approach" />
      <fieldset className="choices">
        <legend>Layanan</legend>
        {SERVICES.map((s) => <label key={s.id} className="choice"><input type="checkbox" name="services" value={s.id} /><span>{s.name}</span></label>)}
      </fieldset>
      <fieldset className="choices">
        <legend>Cara konseling</legend>
        <label className="choice"><input type="checkbox" name="modes" value="online" defaultChecked /><span>Online</span></label>
        <label className="choice"><input type="checkbox" name="modes" value="offline" /><span>Tatap muka</span></label>
      </fieldset>
      <Field label="Alamat praktik (untuk tatap muka)" name="address" />
      <div><Submit>Tambah psikolog</Submit></div>
    </Form>
  );
}
