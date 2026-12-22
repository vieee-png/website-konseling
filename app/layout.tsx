import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Nav } from "@/components/nav";
import { currentUser } from "@/lib/auth";
import { DEMO, SITE } from "@/lib/config";

// Semua halaman memuat data per pengguna, jadi tidak ada yang di-cache saat build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Cari psikolog yang cocok, lihat izin dan keahliannya, lalu pesan sesi konseling online atau tatap muka.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await currentUser();
  return (
    <html lang="id">
      <body>
        <a className="skip" href="#isi">Lewati ke isi</a>
        {DEMO && <p className="demo-bar">Mode demo. Psikolog fiktif dan pembayaran simulasi. Jangan isi data pribadi sungguhan.</p>}
        <header className="top">
          <Link href="/" className="brand">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 17C3 8 9 3 16 3s13 5 13 14z" fill="currentColor" /><path d="M16 15v10a3 3 0 0 0 6 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
            {SITE.name}
          </Link>
          <Nav role={user?.role} />
        </header>
        <main id="isi">{children}</main>
        <footer>
          <div>
            <p className="crisis"><strong>Butuh bantuan segera?</strong> Layanan ini bukan untuk keadaan darurat. Bila Anda berpikir untuk mengakhiri hidup atau menyakiti diri, telepon <a href="tel:119">119</a> lalu tekan 8 (Healing119, Kementerian Kesehatan), atau datangi IGD terdekat.</p>
            <p className="foot"><span>{SITE.name}</span><Link href="/psikolog">Cari psikolog</Link><Link href="/privasi">Kebijakan privasi</Link><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
