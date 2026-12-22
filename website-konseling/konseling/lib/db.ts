import "server-only";
import { SCHEMA } from "./schema";
import { seed } from "./seed";

export type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

/**
 * DATABASE_URL terisi  -> PostgreSQL biasa (Netlify dan server lain).
 * DATABASE_URL kosong  -> PGlite, PostgreSQL lokal yang menyimpan data di ./.data.
 */
async function connect(): Promise<Query> {
  // NETLIFY_DB_URL diisi otomatis bila memakai Netlify Database.
  const url = process.env.DATABASE_URL || process.env.NETLIFY_DB_URL;
  if (url) return connectPostgres(url);

  // Di Netlify file tidak tersimpan, jadi database lokal akan kehilangan data.
  if (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME)
    throw new Error("DATABASE_URL belum diisi. Tambahkan di Netlify: Project configuration > Environment variables, lalu deploy ulang.");

  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite("./.data");
  const query: Query = async <T,>(text: string, params: unknown[] = []) => (await db.query<T>(text, params)).rows;
  await db.exec(SCHEMA);
  await seed(query);
  return query;
}

async function connectPostgres(connectionString: string): Promise<Query> {
  const { Pool } = await import("pg");
  // Di serverless setiap instance punya pool sendiri, jadi ukurannya dibuat kecil.
  const pool = new Pool({ connectionString, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
  // Koneksi menganggur bisa diputus server database. Pool akan membuat yang baru.
  pool.on("error", (e) => console.error("Koneksi database terputus:", e.message));

  // Beberapa instance bisa mulai bersamaan. Kunci ini memastikan hanya satu yang menyiapkan tabel dan data awal.
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(720119)");
    await client.query(SCHEMA);
    await seed(async <T,>(text: string, params: unknown[] = []) => (await client.query(text, params)).rows as T[]);
    await client.query("commit");
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
  return async <T,>(text: string, params: unknown[] = []) => (await pool.query(text, params)).rows as T[];
}

// Disimpan di globalThis supaya hot reload tidak membuka database dua kali.
const store = globalThis as unknown as { __db?: Promise<Query> };

export const q: Query = async (text, params) => {
  store.__db ??= connect().catch((e) => {
    store.__db = undefined;
    throw e;
  });
  return (await store.__db)(text, params);
};
