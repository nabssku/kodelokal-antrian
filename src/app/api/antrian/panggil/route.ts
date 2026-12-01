import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  clearSessionCookies,
  decryptSessionCookie,
} from "@/lib/session";

import { panggilBerikutnya, ulangiPanggilan } from "@/lib/data";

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

  let body: { loket_id?: number; antrian_id?: number; aksi?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, pesan: "Format tidak dikenali." }, { status: 400 });
  }

  if (body.aksi === "ulang") {
    const id = Number(body.antrian_id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ ok: false, pesan: "Antrean tidak valid." }, { status: 422 });
    }
    const hasil = await ulangiPanggilan(id);
    return NextResponse.json(hasil, { status: hasil.ok ? 200 : 404 });
  }

  const loketId = Number(body.loket_id);
  if (!Number.isInteger(loketId) || loketId <= 0) {
    return NextResponse.json({ ok: false, pesan: "Pilih loket lebih dulu." }, { status: 422 });
  }
  const hasil = await panggilBerikutnya(loketId);
  return NextResponse.json(hasil, { status: hasil.ok ? 200 : hasil.kosong ? 409 : 500 });
}
