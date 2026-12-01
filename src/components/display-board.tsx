"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { StateAntrian } from "@/lib/types";
import { CONTOH_PANGGILAN, dukunganSuara, teksPanggilan, ucapkan } from "@/lib/speech";
import { tanggalPanjang } from "@/lib/format";

function jamLengkap(d: Date) {
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(".");
}

export function DisplayBoard({ awal }: { awal: StateAntrian }) {
  const [state, setState] = useState<StateAntrian>(awal);
  const [jam, setJam] = useState("--.--.--");
  const [suaraAktif, setSuaraAktif] = useState(false);
  const [terputus, setTerputus] = useState(false);
  const [dukungan, setDukungan] = useState<boolean | null>(null);
  const terakhirRef = useRef("");
  const suaraRef = useRef(false);

  useEffect(() => {
    setDukungan(dukunganSuara());
    setJam(jamLengkap(new Date()));
    const timer = setInterval(() => setJam(jamLengkap(new Date())), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    suaraRef.current = suaraAktif;
  }, [suaraAktif]);

  useEffect(() => {
    let batal = false;
    async function tarik() {
      try {
        const res = await fetch("/api/antrian/state", { cache: "no-store" });
        if (!res.ok) throw new Error("gagal");
        const json = (await res.json()) as StateAntrian;
        if (!batal) {
          setState(json);
          setTerputus(false);
        }
      } catch {
        if (!batal) setTerputus(true);
      }
    }
    const timer = setInterval(tarik, 2000);
    return () => {
      batal = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!suaraAktif || !state.terakhir) return;
    const t = state.terakhir;
    const kunci = `${t.id}-${t.panggilan}`;
    if (terakhirRef.current === kunci) return;
    terakhirRef.current = kunci;
    ucapkan(teksPanggilan(t.prefix ?? "", t.nomor, t.nama_loket, t.nama_layanan));
  }, [state.terakhir, suaraAktif]);

  const aktifkanSuara = useCallback(() => {
    setSuaraAktif(true);
    ucapkan("Suara panggilan antrian aktif.");
  }, []);

  const layarPenuh = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const [tanggal, setTanggal] = useState("");
  useEffect(() => {
    setTanggal(tanggalPanjang(new Date()));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-void">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/logo-full-dark.png"
            alt="KodeLokal"
            width={931}
            height={358}
            className="h-7 w-auto"
          />
          <span className="h-5 w-px bg-line-2" aria-hidden="true" />
          <span className="text-sm font-medium text-ink-2">Papan antrian</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="num text-2xl leading-none text-ink sm:text-3xl" aria-live="off">
              {jam}
            </p>
            <p className="mt-1 text-xs text-ink-3">{tanggal}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={layarPenuh} className="btn btn-outline px-3 text-xs">
              Layar penuh
            </button>
            <button
              type="button"
              onClick={() => {
                setSuaraAktif(true);
                ucapkan(CONTOH_PANGGILAN);
              }}
              className="btn btn-outline px-3 text-xs"
              disabled={dukungan === false}
            >
              Uji suara
            </button>
            <button
              type="button"
              onClick={() => setSuaraAktif((v) => !v)}
              className="btn btn-outline px-3 text-xs"
              aria-pressed={suaraAktif}
              disabled={dukungan === false}
            >
              {dukungan === false
                ? "Suara tidak didukung"
                : suaraAktif
                  ? "Suara aktif"
                  : "Suara mati"}
            </button>
          </div>
        </div>
      </header>

      {dukungan === false ? (
        <p className="bg-panel-2 px-4 py-2 text-center text-xs text-ink-2" role="status">
          Peramban ini tidak mendukung Web Speech API, jadi panggilan suara tidak
          berbunyi. Nomor dan loket tetap tampil di layar. Untuk suara Bahasa
          Indonesia, buka layar ini di Chrome, Edge, atau Safari versi terbaru.
        </p>
      ) : null}

      {terputus ? (
        <p className="bg-orange/15 px-4 py-2 text-center text-xs text-orange" role="status">
          Koneksi ke server terputus. Layar mencoba menyambung ulang setiap dua detik.
        </p>
      ) : null}

      <main className="grid flex-1 gap-3 p-3 sm:gap-4 sm:p-6 lg:grid-cols-3">
        {state.layanan.map((l) => {
          const berikut = state.menunggu.find((m) => m.layanan_id === l.id);
          return (
            <section
              key={l.id}
              className="panel flex min-h-[16rem] flex-col p-5 sm:p-6"
              aria-label={`Antrean ${l.nama}`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-ink-2">
                  {l.nama}
                </h2>
                <span className="num text-xs text-ink-3">{l.menunggu} menunggu</span>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                {l.sedang ? (
                  <>
                    <p className="num text-[5.5rem] font-medium leading-[0.9] tracking-tight text-ink sm:text-[7rem] xl:text-[8rem]">
                      {l.sedang.kode}
                    </p>
                    <p className="num mt-4 text-xl font-medium text-amber sm:text-2xl">
                      {l.sedang.nama_loket ?? "Loket"}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="num text-[5.5rem] font-medium leading-none text-ink-3/40 sm:text-[7rem]">
                      {l.prefix}
                    </p>
                    <p className="mt-4 text-sm text-ink-3">Belum ada panggilan</p>
                  </>
                )}
              </div>

              <div className="flex items-baseline justify-between border-t border-line pt-3 text-xs text-ink-3">
                <span>Berikutnya</span>
                <span className="num text-sm text-ink-2">
                  {berikut ? berikut.kode : "belum ada"}
                </span>
              </div>
            </section>
          );
        })}
      </main>

      <footer className="border-t border-line px-4 py-4 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <p className="label">Menunggu</p>
          {state.menunggu.length === 0 ? (
            <p className="text-sm text-ink-3">Tidak ada antrean menunggu.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {state.menunggu.slice(0, 14).map((m) => (
                <li
                  key={m.id}
                  className="num rounded border border-line-2 px-2.5 py-1 text-sm text-ink-2"
                >
                  {m.kode}
                </li>
              ))}
            </ul>
          )}
        </div>
      </footer>

      {!suaraAktif && dukungan !== false ? (
        <div className="sticky bottom-0 border-t border-line bg-panel/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-ink-2">
              Peramban memblokir suara sebelum ada interaksi. Klik tombol ini sekali
              supaya panggilan dibacakan dengan suara Bahasa Indonesia.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => ucapkan(CONTOH_PANGGILAN)}
                className="btn btn-outline text-sm"
              >
                Uji suara
              </button>
              <button type="button" onClick={aktifkanSuara} className="btn btn-primary text-sm">
                Aktifkan suara panggilan
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
