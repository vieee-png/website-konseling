"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Signal =
  | { type: "ready" | "bye" }
  | { type: "offer" | "answer"; call: string; sdp: string }
  | { type: "ice"; call: string; candidate: RTCIceCandidateInit };

const LABEL = { idle: "", waiting: "Menunggu lawan bicara masuk…", connecting: "Menyambungkan…", connected: "Tersambung", lost: "Sambungan terputus. Mencoba lagi…" };

/**
 * Video call 1:1 antar browser (WebRTC). Klien selalu menjadi pihak yang memanggil,
 * sehingga kedua sisi tidak pernah saling memanggil bersamaan.
 */
export function VideoRoom({ id, caller, partner, iceServers }: { id: string; caller: boolean; partner: string; iceServers: RTCIceServer[] }) {
  const [state, setState] = useState<keyof typeof LABEL>("idle");
  const [error, setError] = useState("");
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const local = useRef<HTMLVideoElement>(null);
  const remote = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const pc = useRef<RTCPeerConnection | null>(null);
  const call = useRef("");
  const queue = useRef<RTCIceCandidateInit[]>([]);
  const last = useRef(0);
  const active = useRef(false);

  const url = `/api/sesi/${id}/sinyal`;
  const send = useCallback((s: Signal) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s), keepalive: s.type === "bye" }).catch(() => null), [url]);

  const open = useCallback((callId: string) => {
    pc.current?.close();
    const conn = new RTCPeerConnection({ iceServers });
    pc.current = conn;
    call.current = callId;
    queue.current = [];
    stream.current?.getTracks().forEach((t) => conn.addTrack(t, stream.current!));
    conn.onicecandidate = (e) => { if (e.candidate) send({ type: "ice", call: callId, candidate: e.candidate.toJSON() }); };
    conn.ontrack = (e) => { if (remote.current) remote.current.srcObject = e.streams[0]; };
    conn.onconnectionstatechange = () => {
      if (pc.current !== conn) return;
      if (conn.connectionState === "connected") setState("connected");
      if (conn.connectionState === "failed") { setState("lost"); send({ type: "ready" }); }
    };
    setState("connecting");
    return conn;
  }, [iceServers, send]);

  const handle = useCallback(async (s: Signal) => {
    if (s.type === "ready") {
      if (!caller) return void (await send({ type: "ready" }));
      const callId = crypto.randomUUID();
      const conn = open(callId);
      await conn.setLocalDescription(await conn.createOffer());
      await send({ type: "offer", call: callId, sdp: conn.localDescription!.sdp });
    } else if (s.type === "offer" && !caller) {
      const conn = open(s.call);
      await conn.setRemoteDescription({ type: "offer", sdp: s.sdp });
      await conn.setLocalDescription(await conn.createAnswer());
      await send({ type: "answer", call: s.call, sdp: conn.localDescription!.sdp });
    } else if (s.type === "answer" && s.call === call.current && pc.current) {
      await pc.current.setRemoteDescription({ type: "answer", sdp: s.sdp });
      for (const c of queue.current.splice(0)) await pc.current.addIceCandidate(c);
    } else if (s.type === "ice" && s.call === call.current && pc.current) {
      if (pc.current.remoteDescription) await pc.current.addIceCandidate(s.candidate);
      else queue.current.push(s.candidate);
    } else if (s.type === "bye") {
      pc.current?.close();
      pc.current = null;
      if (remote.current) remote.current.srcObject = null;
      setState("waiting");
    }
  }, [caller, open, send]);

  const leave = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    send({ type: "bye" });
    pc.current?.close();
    pc.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setState("idle");
  }, [send]);

  useEffect(() => {
    window.addEventListener("pagehide", leave);
    return () => { window.removeEventListener("pagehide", leave); leave(); };
  }, [leave]);

  const live = state !== "idle";

  // Jaga layar HP tetap menyala selama sesi. Browser melepasnya saat pindah aplikasi, jadi diminta lagi saat kembali.
  useEffect(() => {
    if (!live || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let ended = false;
    const keep = async () => {
      if (document.visibilityState !== "visible") return;
      const next = await navigator.wakeLock.request("screen").catch(() => undefined);
      if (ended) next?.release();
      else lock = next;
    };
    keep();
    document.addEventListener("visibilitychange", keep);
    return () => { ended = true; document.removeEventListener("visibilitychange", keep); lock?.release(); };
  }, [live]);

  async function join() {
    setError("");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } catch {
      return setError("Kamera atau mikrofon tidak bisa dipakai. Beri izin di browser, tutup aplikasi lain yang memakainya, lalu coba lagi.");
    }
    const start = await fetch(url).catch(() => null);
    if (!start?.ok) {
      stream.current.getTracks().forEach((t) => t.stop());
      return setError("Ruang konseling belum bisa dibuka. Muat ulang halaman ini.");
    }
    last.current = (await start.json()).last;
    active.current = true;
    setMic(true);
    setCam(true);
    setState("waiting");
    if (local.current) local.current.srcObject = stream.current;
    await send({ type: "ready" });
    while (active.current) {
      const res = await fetch(`${url}?after=${last.current}`).catch(() => null);
      if (res?.ok) {
        const data = (await res.json()) as { last: number; signals: Signal[] };
        last.current = data.last;
        for (const s of data.signals) if (active.current) await handle(s).catch((e) => console.error("Sinyal gagal diproses", e));
      } else if (res?.status === 403) {
        leave();
        setError("Waktu ruang konseling sudah berakhir.");
      }
      await new Promise((r) => setTimeout(r, pc.current?.connectionState === "connected" ? 3000 : 1000));
    }
  }

  const toggle = (kind: "audio" | "video") => {
    const track = stream.current?.getTracks().find((t) => t.kind === kind);
    if (!track) return;
    track.enabled = !track.enabled;
    (kind === "audio" ? setMic : setCam)(track.enabled);
  };

  return (
    <section className="room" aria-label="Ruang konseling" data-state={state}>
      <div className="stage">
        <video ref={remote} autoPlay playsInline hidden={state !== "connected"} />
        <video ref={local} autoPlay playsInline muted className="self" hidden={!live} />
        {state !== "connected" && (
          <div className="lobby">
            {live ? <p role="status">{LABEL[state]}</p> : (
              <>
                <h2>Ruang konseling dengan {partner}</h2>
                <p>Cari tempat yang tenang dan pakai earphone. Sesi tidak direkam oleh website ini.</p>
                <button className="btn accent" onClick={join}>Masuk ke ruang konseling</button>
              </>
            )}
            {error && <p className="notice bad" role="alert">{error}</p>}
          </div>
        )}
      </div>
      {live && (
        <div className="controls">
          <button className={mic ? "btn ghost" : "btn off"} onClick={() => toggle("audio")} aria-label={mic ? "Matikan mikrofon" : "Nyalakan mikrofon"}>{mic ? "Mikrofon" : "Mikrofon mati"}</button>
          <button className={cam ? "btn ghost" : "btn off"} onClick={() => toggle("video")} aria-label={cam ? "Matikan kamera" : "Nyalakan kamera"}>{cam ? "Kamera" : "Kamera mati"}</button>
          <button className="btn danger" onClick={leave}>Keluar</button>
        </div>
      )}
    </section>
  );
}
