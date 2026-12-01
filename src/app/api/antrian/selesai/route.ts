import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  clearSessionCookies,
  decryptSessionCookie,
} from "@/lib/session";

import { selesaikan } from "@/lib/data";

export async function POST(request: NextRequest) {
  const sesi = await decryptSessionCookie(
    request.cookies.get(SESSION_COOKIE_NAME)?.value
  );
  if (!sesi?.user) {
    const tolak = NextResponse.json(
      {
        ok: false,
        pesan: "Sesi petugas tidak terbaca. Silakan masuk lagi.",
        perluMasuk: true,
      },
      { status: 401 }
    );
    if (request.cookies.get(SESSION_COOKIE_NAME)?.value) {
      clearSessionCookies(tolak);
    }
    return tolak;
  }

  let body: { antrian_id?: number };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, pesan: "Format tidak dikenali." }, { status: 400 });
  }

  const id = Number(body.antrian_id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, pesan: "Antrean tidak valid." }, { status: 422 });
  }

  const hasil = await selesaikan(id);
  return NextResponse.json(hasil, { status: hasil.ok ? 200 : 404 });
}
