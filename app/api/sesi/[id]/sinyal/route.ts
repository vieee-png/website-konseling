import { currentUser } from "@/lib/auth";
import { findBooking, roomOpen } from "@/lib/data";
import { q } from "@/lib/db";

// Perantara untuk menyambungkan dua browser. Video dan suara tidak lewat atau disimpan di server ini.
type Ctx = { params: Promise<{ id: string }> };

async function access(ctx: Ctx) {
  const user = await currentUser();
  if (!user) return null;
  const b = await findBooking((await ctx.params).id, user);
  return b && b.mode === "online" && roomOpen(b) ? { user, b } : null;
}

export async function GET(req: Request, ctx: Ctx) {
  const a = await access(ctx);
  if (!a) return Response.json({ error: "Ruang belum dibuka" }, { status: 403 });
  const after = new URL(req.url).searchParams.get("after");
  if (after === null) {
    const [{ last }] = await q<{ last: string }>("select coalesce(max(id),0) as last from signals where booking_id=$1", [a.b.id]);
    return Response.json({ last: Number(last), signals: [] });
  }
  const rows = await q<{ id: string; payload: string }>(
    "select id, payload from signals where booking_id=$1 and id>$2 and sender_id<>$3 order by id limit 100",
    [a.b.id, Number(after) || 0, a.user.id],
  );
  return Response.json({ last: rows.length ? Number(rows[rows.length - 1].id) : Number(after) || 0, signals: rows.map((r) => JSON.parse(r.payload)) });
}

export async function POST(req: Request, ctx: Ctx) {
  const a = await access(ctx);
  if (!a) return Response.json({ error: "Ruang belum dibuka" }, { status: 403 });
  const body = await req.json().catch(() => null);
  const payload = JSON.stringify(body);
  if (!body || payload.length > 30_000) return Response.json({ error: "Data tidak valid" }, { status: 400 });
  await q("delete from signals where booking_id=$1 and created_at < now() - interval '10 minutes'", [a.b.id]);
  await q("insert into signals (booking_id, sender_id, payload) values ($1,$2,$3)", [a.b.id, a.user.id, payload]);
  return Response.json({ ok: true });
}
