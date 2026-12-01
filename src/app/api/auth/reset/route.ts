import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  clearSessionCookies,
  decryptSessionCookie,
  sanitizeReturnTo,
} from "@/lib/session";

/**
 * GET /api/auth/reset
 * Membersihkan cookie sesi yang rusak/kedaluwarsa lalu mengantar petugas ke
 * halaman masuk. Dipakai oleh layout dashboard supaya cookie mati tidak
 * membuat halaman dan API saling bertentangan.
 */
export async function GET(request: NextRequest) {
  const returnTo = sanitizeReturnTo(
    request.nextUrl.searchParams.get("returnTo"),
    "/dashboard"
  );
  const rawCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const masihValid = Boolean(await decryptSessionCookie(rawCookie));

  if (masihValid) {
    return NextResponse.redirect(new URL(returnTo, request.url));
  }

  const response = NextResponse.redirect(
    new URL("/masuk?alasan=sesi-berakhir", request.url)
  );
  response.headers.set("Cache-Control", "no-store");
  clearSessionCookies(response);
  return response;
}
