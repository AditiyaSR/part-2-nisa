/**
 * API helpers: consistent response shape, error handling, admin guard.
 * Never leak stack traces to the client.
 */
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ApiResponse } from "@/types";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>({ ok: true, data }, { status });
}

export function err(message: string, status = 400) {
  return NextResponse.json<ApiResponse<never>>({ ok: false, error: message }, { status });
}

export function unauthorized() {
  return NextResponse.json<ApiResponse<never>>(
    { ok: false, error: "Unauthorized" },
    { status: 401 }
  );
}

export function forbidden() {
  return NextResponse.json<ApiResponse<never>>(
    { ok: false, error: "Forbidden" },
    { status: 403 }
  );
}

export function notFound(message = "Not found") {
  return NextResponse.json<ApiResponse<never>>(
    { ok: false, error: message },
    { status: 404 }
  );
}

/**
 * Handle Zod validation errors → 400 with readable message.
 */
export function handleZodError(e: ZodError) {
  const first = e.issues[0];
  const msg = first ? `${first.path.join(".") || "input"}: ${first.message}` : "Validasi gagal";
  return err(msg, 400);
}

/**
 * Generic error handler — never expose internal details.
 */
export function handleError(e: unknown) {
  console.error("[API ERROR]", e);
  if (e instanceof ZodError) return handleZodError(e);
  if (e instanceof Error && e.message.includes("Unique")) {
    return err("Data dengan slug tersebut sudah ada", 409);
  }
  return err("Terjadi kesalahan server", 500);
}

/**
 * Admin guard for Route Handlers.
 * Returns the admin user or null. Caller must return unauthorized() when null.
 */
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  return admin;
}

/**
 * Parse specs JSON string safely.
 */
export function parseSpecs(raw?: string | null) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function parseProcessSteps(raw?: string | null) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return null;
  } catch {
    return null;
  }
}

export { db };
