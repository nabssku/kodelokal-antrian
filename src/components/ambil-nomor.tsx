"use client";

import Link from "next/link";
import { useState } from "react";
import type { LayananState } from "@/lib/types";

type Hasil = {
  ok: boolean;
  kode?: string;
  nomor?: number;
  prefix?: string;
  layanan?: string;
  loket?: string;
  menunggu?: number;
  estimasi?: number;
  pesan?: string;
  modeDemo?: boolean;
};

export function AmbilNomor({ layanan }: { layanan: LayananState[] }) {
  const [pilihan, setPilihan] = useState<number | null>(layanan[0]?.id ?? null);
  const [status, setStatus] = useState<"idle" | "kirim" | "sukses" | "gagal">("idle");
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [galat, setGalat] = useState("");

  async function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pilihan) {
      setGalat("Pilih layanan lebih dulu.");
      setStatus("gagal");
      return;
    }
    setStatus("kirim");
    setGalat("");
    try {
      const res = await fetch("/api/antrian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layanan_id: pilihan }),
      });
      const json = (await res.json()) as Hasil;
      if (!res.ok || !json.ok) {
        setStatus("gagal");
        setGalat(json.pesan || "Nomor antrian gagal dibuat.");
        return;
      }
      setHasil(json);
      setStatus("sukses");
    } catch {
      setStatus("gagal");
      setGalat("Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
    }
  }

  if (layanan.length === 0) {
    return (
      <div className="panel p-6">
        <p className="text-sm font-medium text-ink">Belum ada layanan aktif.</p>
        <p className="mt-1 text-sm text-ink-2">
          Petugas perlu mengaktifkan layanan dan loket lebih dulu. Hubungi loket
          informasi bila tetap kosong.
        </p>
      </div>
    );
  }

  if (status === "sukses" && hasil?.kode) {
    return (
      <div className="panel overflow-hidden" role="status" aria-live="polite">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <p className="label">Nomor antrian kamu</p>
          <p className="num text-xs text-ink-3">{hasil.layanan}</p>
        </div>

        <div className="px-5 py-7 text-center sm:px-8">
          <p className="num text-[5.5rem] font-medium leading-none tracking-tight text-amber sm:text-[7rem]">
            {hasil.kode}
          </p>
          <p className="mt-4 text-sm text-ink-2">
            Silakan menunggu panggilan. Nomor muncul di layar antrian dan
            dipanggil dengan suara.
          </p>
        </div>

        <dl className="grid grid-cols-2 border-t border-dashed border-line-2">
          <div className="border-r border-dashed border-line-2 px-5 py-4">
            <dt className="label">Perkiraan tunggu</dt>
            <dd className="num mt-1 text-xl text-ink">{hasil.estimasi ?? 0} menit</dd>
          </div>
          <div className="px-5 py-4">
            <dt className="label">Antrean di depan</dt>
            <dd className="num mt-1 text-xl text-ink">{hasil.menunggu ?? 0} orang</dd>
          </div>
        </dl>

        <div className="border-t border-line px-5 py-4">
          <p className="text-xs leading-relaxed text-ink-3">
            Tujuan: {hasil.loket}. Simpan nomor ini, bisa juga lihat layar antrian
            untuk memantau giliran.
          </p>
          {hasil.modeDemo ? (
            <p className="mt-2 rounded-md border border-amber/40 bg-amber/10 px-3 py-2 text-xs text-amber">
              Mode pratinjau: database belum terhubung, nomor ini hanya contoh.
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline text-sm"
              onClick={() => {
                setStatus("idle");
                setHasil(null);
              }}
            >
              Ambil nomor lain
            </button>
            <Link href="/display" className="btn btn-ghost text-sm">
              Lihat layar antrian
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={kirim} className="panel p-5 sm:p-6">
      <fieldset className="border-0 p-0">
        <legend className="text-base font-semibold text-ink">Pilih layanan</legend>
        <p className="mt-1 text-sm text-ink-2">
          Nomor berbeda untuk tiap layanan, jadi tidak tertukar dengan loket lain.
        </p>
        <div className="mt-4 grid gap-2">
          {layanan.map((l) => {
            const aktif = pilihan === l.id;
            return (
              <label
                key={l.id}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
                  aktif
                    ? "border-amber bg-amber/8"
                    : "border-line-2 hover:border-blue/60 hover:bg-panel-2"
                }`}
              >
                <input
                  type="radio"
                  name="layanan"
                  value={l.id}
                  checked={aktif}
                  onChange={() => setPilihan(l.id)}
                  className="mt-1 h-4 w-4 accent-[#fbbf4d]"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-ink">{l.nama}</span>
                    <span className="num text-xs text-ink-3">{l.menunggu} menunggu</span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-2">
                    {l.deskripsi}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {status === "gagal" ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-orange/40 bg-orange/10 px-3 py-2 text-sm text-orange"
        >
          {galat}
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn-primary mt-5 w-full"
        disabled={status === "kirim"}
        aria-busy={status === "kirim"}
      >
        {status === "kirim" ? "Membuat nomor..." : "Ambil nomor antrian"}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">
        Nomor berlaku untuk hari ini. Antrean disimpan di database, jadi tidak
        hilang saat halaman ditutup.
      </p>
    </form>
  );
}
