/**
 * Admin authentication utilities.
 *
 * Approach:
 *  - Passwords hashed with bcryptjs (10 rounds).
 *  - Session token: random 64-byte hex stored in AdminSession table with 7-day expiry.
 *  - Token delivered via httpOnly + SameSite=Lax + Secure-when-production cookie.
 *  - Never expose passwordHash to client.
 */
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "de_admin_session";
const SESSION_TTL_DAYS = 7;
const BCRYPT_ROUNDS = 10;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export async function createSession(adminId: string): Promise<string> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await db.adminSession.create({
    data: { token, adminId, expiresAt },
  });
  return token;
}

export async function destroySession(token: string): Promise<void> {
  try {
    await db.adminSession.deleteMany({ where: { token } });
  } catch {
    // ignore
  }
}

export async function getAdminFromSession(token?: string | null) {
  if (!token) return null;
  const session = await db.adminSession.findUnique({
    where: { token },
    include: { admin: true },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await db.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return {
    id: session.admin.id,
    email: session.admin.email,
    name: session.admin.name,
    role: session.admin.role,
  };
}

/**
 * Server-side helper: read the session cookie and return the current admin
 * (or null). Use inside Server Components / Route Handlers.
 */
export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return getAdminFromSession(token);
}

export function setSessionCookie(token: string) {
  const expires = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  return [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    `Expires=${expires.toUTCString()}`,
    "HttpOnly",
    "SameSite=Lax",
    process.env.NODE_ENV === "production" ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export function clearSessionCookie() {
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
    "HttpOnly",
    "SameSite=Lax",
    process.env.NODE_ENV === "production" ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}
