import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { INITIAL_DB } from "./seed";
import { DEFAULT_CATEGORIES, type LocalDatabase, type User } from "./types";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "liga-computer-data")
  : path.join(process.cwd(), "data");
const DB_PATH = process.env.LOCAL_DB_PATH
  ? path.resolve(process.env.LOCAL_DB_PATH)
  : path.join(DATA_DIR, "db.json");

let writeQueue: Promise<void> = Promise.resolve();
let pgInitialized = false;

function getSql() {
  const url = process.env.DATABASE_URL;
  return url ? neon(url) : null;
}

async function ensurePgTable() {
  const sql = getSql();
  if (!sql) return null;
  if (!pgInitialized) {
    await sql`
      CREATE TABLE IF NOT EXISTS liga_store_state (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS liga_users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        city TEXT,
        address TEXT,
        points INTEGER NOT NULL DEFAULT 0,
        vouchers JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`ALTER TABLE liga_users ADD COLUMN IF NOT EXISTS points INTEGER NOT NULL DEFAULT 0`;
    await sql`ALTER TABLE liga_users ADD COLUMN IF NOT EXISTS vouchers JSONB NOT NULL DEFAULT '[]'::jsonb`;
    const rows = await sql`SELECT id FROM liga_store_state WHERE id = 'main'`;
    if (rows.length === 0) {
      await sql`
        INSERT INTO liga_store_state (id, payload)
        VALUES ('main', ${JSON.stringify(INITIAL_DB)}::jsonb)
        ON CONFLICT (id) DO NOTHING
      `;
    }
    pgInitialized = true;
  }
  return sql;
}

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
  }
}

function normalizeDb(db: LocalDatabase): LocalDatabase {
  const categories =
    Array.isArray(db.storeConfig?.categories) && db.storeConfig.categories.length > 0
      ? db.storeConfig.categories
      : Array.from(
          new Set([
            ...DEFAULT_CATEGORIES,
            ...(db.storeConfig?.enabledCategories || []),
            ...(db.products || []).map((p) => p.category),
          ]),
        );
  return {
    ...db,
    storeConfig: {
      ...db.storeConfig,
      categories,
      enabledCategories:
        Array.isArray(db.storeConfig?.enabledCategories) &&
        db.storeConfig.enabledCategories.length > 0
          ? db.storeConfig.enabledCategories
          : categories,
    },
    discounts: Array.isArray(db.discounts) ? db.discounts : [],
    users: Array.isArray(db.users) ? db.users : [],
  };
}

export async function readDb(): Promise<LocalDatabase> {
  const sql = await ensurePgTable();
  if (sql) {
    const rows = await sql`SELECT payload FROM liga_store_state WHERE id = 'main'`;
    if (rows[0]?.payload) {
      return normalizeDb(rows[0].payload as LocalDatabase);
    }
    return normalizeDb(INITIAL_DB);
  }
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return normalizeDb(JSON.parse(raw) as LocalDatabase);
}

export async function writeDb(next: LocalDatabase): Promise<void> {
  const sql = await ensurePgTable();
  if (sql) {
    await sql`
      INSERT INTO liga_store_state (id, payload, updated_at)
      VALUES ('main', ${JSON.stringify(next)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE
      SET payload = EXCLUDED.payload, updated_at = NOW()
    `;
    return;
  }
  await ensureDbFile();
  const tmpPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(next, null, 2), "utf8");
  await fs.rename(tmpPath, DB_PATH);
}

export async function mutateDb<T>(
  updater: (db: LocalDatabase) => T | Promise<T>,
): Promise<T> {
  let result!: T;
  const task = writeQueue.then(async () => {
    const db = await readDb();
    result = await updater(db);
    await writeDb(db);
  });
  writeQueue = task.catch(() => undefined);
  await task;
  return result;
}

export async function findUserByContact(contact: string): Promise<User | null> {
  const norm = contact.trim().toLowerCase();
  const sql = await ensurePgTable();
  if (sql) {
    const rows = await sql`
      SELECT id, name, contact, password_hash AS "passwordHash", city, address, points, vouchers, created_at AS "createdAt"
      FROM liga_users WHERE LOWER(contact) = ${norm} LIMIT 1
    `;
    return (rows[0] as User | undefined) || null;
  }
  const db = await readDb();
  return (db.users || []).find((u) => u.contact.toLowerCase() === norm) || null;
}

export async function findUserById(id: string): Promise<User | null> {
  const sql = await ensurePgTable();
  if (sql) {
    const rows = await sql`
      SELECT id, name, contact, password_hash AS "passwordHash", city, address, points, vouchers, created_at AS "createdAt"
      FROM liga_users WHERE id = ${id} LIMIT 1
    `;
    return (rows[0] as User | undefined) || null;
  }
  const db = await readDb();
  return (db.users || []).find((u) => u.id === id) || null;
}

export async function createUserRecord(user: User): Promise<User> {
  const sql = await ensurePgTable();
  if (sql) {
    await sql`
      INSERT INTO liga_users (id, name, contact, password_hash, city, address, points, vouchers, created_at)
      VALUES (${user.id}, ${user.name}, ${user.contact.toLowerCase()}, ${user.passwordHash}, ${user.city || null}, ${user.address || null}, ${user.points || 0}, ${JSON.stringify(user.vouchers || [])}::jsonb, ${user.createdAt})
    `;
    return user;
  }
  await mutateDb((db) => {
    db.users = db.users || [];
    db.users.push({ ...user, contact: user.contact.toLowerCase(), points: user.points || 0, vouchers: user.vouchers || [] });
  });
  return user;
}

export async function addUserPoints(userId: string, delta: number): Promise<void> {
  if (delta <= 0) return;
  const sql = await ensurePgTable();
  if (sql) {
    await sql`UPDATE liga_users SET points = COALESCE(points, 0) + ${delta} WHERE id = ${userId}`;
    return;
  }
  await mutateDb((db) => {
    const u = (db.users || []).find((x) => x.id === userId);
    if (u) u.points = (u.points || 0) + delta;
  });
}

export async function redeemFiveDollarVoucher(userId: string): Promise<{ code: string; points: number } | { error: string }> {
  const code = `LIGA5-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const voucher = { id: `v-${Date.now()}`, code, value: 5, used: false };
  const sql = await ensurePgTable();
  if (sql) {
    const rows = await sql`
      UPDATE liga_users
      SET points = points - 100,
          vouchers = COALESCE(vouchers, '[]'::jsonb) || ${JSON.stringify([voucher])}::jsonb
      WHERE id = ${userId} AND COALESCE(points, 0) >= 100
      RETURNING points
    `;
    if (rows.length === 0) return { error: "Need 100 points to redeem a $5 voucher." };
    await mutateDb((db) => {
      db.discounts = db.discounts || [];
      db.discounts.unshift({ id: `disc-${Date.now()}`, code, type: "fixed", value: 5, active: true });
    });
    return { code, points: Number(rows[0].points) };
  }
  return mutateDb((db) => {
    const u = (db.users || []).find((x) => x.id === userId);
    if (!u || (u.points || 0) < 100) {
      return { error: "Need 100 points to redeem a $5 voucher." };
    }
    u.points = (u.points || 0) - 100;
    u.vouchers = [...(u.vouchers || []), voucher];
    db.discounts = db.discounts || [];
    db.discounts.unshift({ id: `disc-${Date.now()}`, code, type: "fixed", value: 5, active: true });
    return { code, points: u.points };
  });
}
