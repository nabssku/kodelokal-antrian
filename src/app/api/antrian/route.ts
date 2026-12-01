import { NextRequest, NextResponse } from "next/server";
import { ambilNomor } from "@/lib/data";

export async function POST(request: NextRequest) {
  let body: { layanan_id?: unknown };
  try {
    body = (await request.json()) as { layanan_id?: unknown };
  } catch {
    return NextResponse.json({ ok: false, pesan: "Format tidak dikenali." }, { status: 400 });
  }

  const layananId = Number(body.layanan_id);
  if (!Number.isInteger(layananId) || layananId <= 0) {
    return NextResponse.json({ ok: false, pesan: "Pilih layanan lebih dulu." }, { status: 422 });
  }

  const hasil = await ambilNomor(layananId);
  return NextResponse.json(hasil, { status: hasil.ok ? 201 : 422 });
}
