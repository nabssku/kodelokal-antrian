import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  encryptSessionCookie,
  getCookieSecurityOptions,
  sanitizeReturnTo,
  type StoredSession,
} from "@/lib/session";

/**
 * Mode demo hanya aktif selama client SSO belum terdaftar.
 */
export async function GET(request: NextRequest) {
  if (process.env.SSO_CLIENT_ID) {
    return NextResponse.redirect(
      new URL("/api/auth/login?returnTo=/dashboard", request.url)
    );
  }

  const returnTo = sanitizeReturnTo(
    request.nextUrl.searchParams.get("returnTo"),
    "/dashboard"
  );

  const session: StoredSession = {
    user: {
      id: "demo-petugas",
      sub: "demo-petugas",
      name: "Petugas Demo",
      email: "demo@kodelokal.store",
      email_verified: true,
      picture: undefined,
      image: null,
      global_role: "user",
      app_role: "admin",
      app_profile: {},
      role: "ADMIN",
    },
    expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };

  const cookie = await encryptSessionCookie(session);
  const response = NextResponse.redirect(new URL(returnTo, request.url));
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(
    SESSION_COOKIE_NAME,
    cookie,
    getCookieSecurityOptions(SESSION_MAX_AGE_SECONDS)
  );
  return response;
}
