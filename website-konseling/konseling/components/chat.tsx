"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { jam } from "@/lib/format";

type Msg = { id: number; mine: boolean; body: string; at: string };

export function Chat({ id, partner }: { id: string; partner: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const last = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/sesi/${id}/pesan?after=${last.current}`).catch(() => null);
    if (!res?.ok) return;
    const fresh = ((await res.json()) as Msg[]).filter((m) => m.id > last.current);
    if (!fresh.length) return;
    last.current = fresh[fresh.length - 1].id;
    setMessages((old) => [...old, ...fresh]);
  }, [id]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(() => document.hidden || load(), 3000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [load]);

  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const res = await fetch(`/api/sesi/${id}/pesan`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: draft }),
    }).catch(() => null);
    if (!res?.ok) return setError("Pesan belum terkirim. Periksa koneksi lalu coba lagi.");
    setError("");
    setDraft("");
    load();
  }

  return (
    <section className="chat" aria-label={`Chat dengan ${partner}`}>
      <h2>Chat dengan {partner}</h2>
      <div className="messages" ref={box} aria-live="polite">
        {!messages.length && <p className="muted">Belum ada pesan. Gunakan chat untuk pertanyaan seputar sesi. Pesan tidak selalu dibalas segera.</p>}
        {messages.map((m) => <div key={m.id} className={m.mine ? "msg mine" : "msg"}><p>{m.body}</p><time>{jam(m.at)}</time></div>)}
      </div>
      {error && <p className="notice bad" role="alert">{error}</p>}
      <form onSubmit={send}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} placeholder="Tulis pesan" aria-label="Tulis pesan" />
        <button className="btn">Kirim</button>
      </form>
    </section>
  );
}
