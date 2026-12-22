import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/forms";
import { ShadeTree } from "@/components/shade-tree";
import { currentUser, safeNext } from "@/lib/auth";


export const metadata: Metadata = { title: "Daftar" };

export default async function Page({ searchParams }: PageProps<"/daftar">) {
  const next = safeNext((await searchParams).next);
  if (await currentUser()) redirect(next);
  return (
    <div className="auth">
      <div>
        <h1>Buat akun</h1>
        {next.startsWith("/booking/") && <p className="notice good">Jam pilihan Anda akan dilanjutkan setelah ini.</p>}
        <RegisterForm next={next} />
      </div>
      <ShadeTree />
    </div>
  );
}
