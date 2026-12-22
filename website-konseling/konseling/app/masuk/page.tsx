import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms";
import { ShadeTree } from "@/components/shade-tree";
import { currentUser, safeNext } from "@/lib/auth";
import { DEMO } from "@/lib/config";

export const metadata: Metadata = { title: "Masuk" };

export default async function Page({ searchParams }: PageProps<"/masuk">) {
  const next = safeNext((await searchParams).next);
  if (await currentUser()) redirect(next);
  return (
    <div className="auth">
      <div>
        <h1>Masuk</h1>
        {next.startsWith("/booking/") && <p className="notice good">Jam pilihan Anda akan dilanjutkan setelah ini.</p>}
        <LoginForm next={next} demo={DEMO} />
      </div>
      <ShadeTree />
    </div>
  );
}
