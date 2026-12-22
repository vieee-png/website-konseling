import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q } from "./db";

const COOKIE = "sesi";
const DAYS = 14;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type User = { id: string; name: string; email: string; phone: string; role: "klien" | "psikolog" | "admin" };

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await q<User>(
    `select u.id, u.name, u.email, u.phone, u.role from sessions s join users u on u.id=s.user_id
     where s.token_hash=$1 and s.expires_at > now()`,
    [sha(token)],
  );
  return user ?? null;
});

export async function requireUser(next?: string): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/masuk" + (next ? `?next=${encodeURIComponent(next)}` : ""));
  return user;
}

export async function requireRole(role: User["role"]): Promise<User> {
  const user = await requireUser();
  if (user.role !== role) redirect("/dashboard");
  return user;
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await q("delete from sessions where expires_at < now()");
  await q("insert into sessions values ($1,$2, now() + make_interval(days => $3))", [sha(token), userId, DAYS]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await q("delete from sessions where token_hash=$1", [sha(token)]);
  jar.delete(COOKIE);
}

/** Hanya izinkan tujuan di dalam website sendiri setelah login. */
export const safeNext = (v: unknown) => (typeof v === "string" && /^\/(?![/\\])/.test(v) ? v : "/dashboard");
