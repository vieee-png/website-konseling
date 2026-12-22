"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/lib/actions";

/** Menu berjajar di layar lebar, dan tombol Menu di HP. */
export function Nav({ role }: { role?: "klien" | "psikolog" | "admin" }) {
  const path = usePathname();
  // Menu dianggap terbuka hanya di halaman tempat ia dibuka, jadi tertutup sendiri setelah pindah halaman.
  const [openAt, setOpenAt] = useState("");
  const open = openAt === path;

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenAt(""); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const link = (href: string, label: string, className?: string) => (
    <Link href={href} className={className} aria-current={path === href ? "page" : undefined} onClick={() => setOpenAt("")}>{label}</Link>
  );

  return (
    <>
      {!role && link("/daftar", "Daftar", "btn small phone")}
      <button className="menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpenAt(open ? "" : path)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        {open ? "Tutup" : "Menu"}
      </button>
      <nav id="menu" aria-label="Utama" className={open ? "open" : undefined}>
        {link("/psikolog", "Cari psikolog")}
        {role === "psikolog" && link("/jadwal", "Jadwal praktik")}
        {role && (role === "admin" ? link("/admin", "Admin") : link("/dashboard", "Dashboard"))}
        {role ? <form action={logout}><button className="link">Keluar</button></form> : link("/masuk", "Masuk")}
        {!role && link("/daftar", "Daftar", "btn small wide-only")}
      </nav>
    </>
  );
}
