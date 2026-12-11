import crypto from "node:crypto";
import { cookies } from "next/headers";
import { findUserById } from "./db";
import type { User } from "./types";

export const USER_COOKIE_NAME = "liga_user_session";
const SECRET =
  process.env.USER_SESSION_SECRET ||
  process.env.ADMIN_SECRET ||
  "liga-computer-user-session-secret";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  if (hash.length !== derived.length) return false;
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(derived));
}

export function signUserToken(userId: string): string {
  const payload = `${userId}.${Date.now()}`;
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyUserToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, issuedAt, sig] = parts;
  if (!userId || !issuedAt || !sig) return null;
  const issuedMs = Number(issuedAt);
  if (!Number.isFinite(issuedMs) || Date.now() - issuedMs > SESSION_TTL_MS) {
    return null;
  }
  const expected = crypto
    .createHmac("sha256", SECRET)
    .update(`${userId}.${issuedAt}`)
    .digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  return userId;
}

export async function getSessionUser(): Promise<Omit<User, "passwordHash"> | null> {
  const store = await cookies();
  const userId = verifyUserToken(store.get(USER_COOKIE_NAME)?.value);
  if (!userId) return null;
  const user = await findUserById(userId);
  if (!user) return null;
  const { passwordHash: _omit, ...safeUser } = user;
  return safeUser;
}
