import { NextRequest, NextResponse } from "next/server";
import {
  LEGACY_COOKIE_NAMES,
  SESSION_COOKIE_NAME,
  clearSessionCookies,
  decryptSessionCookie,
  toPublicSession,
} from "@/lib/session";

/**
 * GET /api/auth/session
 * Mengembalikan sesi pengguna aktif yang aman untuk client (tanpa idToken/rahasia).
 * Cookie yang tidak bisa didekripsi langsung dibuang supaya tidak tertinggal
 * dan membuat permintaan berikutnya ikut gagal.
 */
export async function GET(request: NextRequest) {
  const hasAnyCookie =
    Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value) ||
    LEGACY_COOKIE_NAMES.some((name) => Boolean(request.cookies.get(name)?.value));

  const rawCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const stored = await decryptSessionCookie(rawCookie);
  const publicSession = toPublicSession(stored);

  const response = NextResponse.json(publicSession ?? { user: null }, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!publicSession && hasAnyCookie) {
    clearSessionCookies(response);
  }

  return response;
}
