import Link from "next/link";

export default function NotFound() {
  return <div className="page narrow"><h1>Halaman tidak ditemukan</h1><p>Tautannya mungkin salah, atau halaman ini milik akun lain.</p><p><Link className="btn" href="/">Ke halaman utama</Link></p></div>;
}
