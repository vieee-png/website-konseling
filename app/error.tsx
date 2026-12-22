"use client";

export default function ErrorPage() {
  return <div className="page narrow"><h1>Ada gangguan di server</h1><p>Data yang sudah tersimpan tidak hilang. Muat ulang halaman untuk mencoba lagi.</p><p><button className="btn" onClick={() => location.reload()}>Muat ulang</button></p></div>;
}
