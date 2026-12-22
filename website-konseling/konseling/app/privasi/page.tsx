import type { Metadata } from "next";
import { PRIVACY_VERSION, SITE } from "@/lib/config";
import { tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Kebijakan privasi" };

export default function Page() {
  return (
    <article className="page narrow prose">
      <h1>Kebijakan privasi</h1>
      <p className="notice">Naskah awal, berlaku mulai {tanggal(PRIVACY_VERSION)}. Pengelola perlu meninjaunya bersama ahli hukum sebelum layanan dibuka.</p>
      <h2>Data yang kami simpan</h2>
      <p>Nama, email, nomor telepon, jadwal, dan catatan pembayaran. Untuk konseling, kami juga menyimpan keluhan awal, isi chat, catatan psikolog, ringkasan sesi, dan penilaian Anda. Data tentang kesehatan termasuk data pribadi yang bersifat spesifik menurut Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
      <h2>Untuk apa data dipakai</h2>
      <p>Menjalankan sesi konseling, mengatur jadwal, memproses pembayaran, dan memenuhi kewajiban hukum. Kami tidak menjual data Anda.</p>
      <h2>Siapa yang bisa melihat</h2>
      <p>Keluhan, chat, dan ringkasan ditampilkan kepada Anda dan psikolog Anda. Catatan asesmen hanya ditampilkan kepada psikolog. Halaman admin tidak menampilkan isi konseling. Pengelola teknis database bisa memiliki akses ke data tersimpan dan wajib menjaga kerahasiaannya.</p>
      <h2>Video call</h2>
      <p>Gambar dan suara dikirim terenkripsi antara browser Anda dan psikolog. Website tidak merekam sesi. Sambungan ini dapat memperlihatkan alamat IP satu sama lain secara teknis.</p>
      <h2>Batas kerahasiaan</h2>
      <p>Psikolog dapat membuka informasi seperlunya bila ada risiko serius terhadap keselamatan Anda atau orang lain, atau bila diwajibkan hukum.</p>
      <h2>Hak Anda</h2>
      <p>Anda dapat meminta salinan, perbaikan, atau penghapusan data, dan menarik persetujuan. Hubungi <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
    </article>
  );
}
