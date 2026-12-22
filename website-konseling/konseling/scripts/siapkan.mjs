// Dijalankan otomatis sebelum `npm run dev`. Membuat .env.local berisi kata sandi demo acak,
// supaya tidak ada kata sandi yang ditulis di dalam kode. File itu diabaikan oleh Git.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const FILE = ".env.local";
if (!existsSync(FILE)) writeFileSync(FILE, `# Rahasia di komputer ini. Jangan diunggah ke GitHub.\nDEMO_PASSWORD=${randomBytes(6).toString("hex")}\n`);

const password = readFileSync(FILE, "utf8").match(/^DEMO_PASSWORD=(.+)$/m)?.[1].trim();
console.log(password ? `\n  Kata sandi akun demo: ${password}  (tersimpan di ${FILE})\n` : `\n  DEMO_PASSWORD belum diisi di ${FILE}, jadi akun demo tidak bisa dipakai masuk.\n`);
