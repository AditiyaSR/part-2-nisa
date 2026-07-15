import { ok, handleError } from "@/lib/api-helpers";
import {
  destroySession,
  clearSessionCookie,
  SESSION_COOKIE,
} from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (token) {
      await destroySession(token);
    }

    const res = ok({ success: true });
    res.headers.set("Set-Cookie", clearSessionCookie());

    return res;
  } catch (e) {
    return handleError(e);
  }
}
