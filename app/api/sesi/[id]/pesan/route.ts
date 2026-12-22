import { currentUser } from "@/lib/auth";
import { findBooking } from "@/lib/data";
import { q } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

async function access(ctx: Ctx) {
  const user = await currentUser();
  if (!user) return null;
  const b = await findBooking((await ctx.params).id, user);
  return b && ["terkonfirmasi", "selesai"].includes(b.status) ? { user, b } : null;
}

export async function GET(req: Request, ctx: Ctx) {
  const a = await access(ctx);
  if (!a) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  const after = Number(new URL(req.url).searchParams.get("after")) || 0;
  const rows = await q<{ id: string; sender_id: string; body: string; created_at: Date }>(
    "select id, sender_id, body, created_at from messages where booking_id=$1 and id>$2 order by id limit 200",
    [a.b.id, after],
  );
  return Response.json(rows.map((m) => ({ id: Number(m.id), mine: m.sender_id === a.user.id, body: m.body, at: m.created_at })));
}

export async function POST(req: Request, ctx: Ctx) {
  const a = await access(ctx);
  if (!a) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  const { body } = await req.json().catch(() => ({}));
  const clean = typeof body === "string" ? body.trim().slice(0, 2000) : "";
  if (!clean) return Response.json({ error: "Pesan kosong" }, { status: 400 });
  await q("insert into messages (booking_id, sender_id, body) values ($1,$2,$3)", [a.b.id, a.user.id, clean]);
  return Response.json({ ok: true });
}
