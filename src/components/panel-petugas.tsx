"use client";

import { useCallback, useEffect, useState } from "react";
import type { Antrian, Loket, StateAntrian } from "@/lib/types";
import { CONTOH_PANGGILAN, dukunganSuara, teksPanggilan, ucapkan } from "@/lib/speech";

type Hasil = {
  ok: boolean;
  antrian?: Antrian;
  pesan?: string;
  kosong?: boolean;
  perluMasuk?: boolean;
};

export function PanelPetugas({
  loket,
  awal,
}: {
  loket: Loket[];
  awal: StateAntrian;
}) {
  const [loketId, setLoketId] = useState<number | null>(loket[0]?.id ?? null);
  const [state, setState] = useState<StateAntrian>(awal);
  const [sibuk, setSibuk] = useState<"" | "panggil" | "ulang" | "selesai">("");
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [suaraAktif, setSuaraAktif] = useState(true);
  const [dukungan, setDukungan] = useState<boolean | null>(null);

  useEffect(() => {
    setDukungan(dukunganSuara());
  }, []);

  useEffect(() => {
    let batal = false;
    async function tarik() {
      try {
        const res = await fetch("/api/antrian/state", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as StateAntrian;
        if (!batal) setState(json);
      } catch {
        /* biarkan data terakhir tampil */
      }
    }
    const timer = setInterval(tarik, 3000);
    return () => {
      batal = true;
      clearInterval(timer);
    };
  }, []);

  const loketAktif = loket.find((l) => l.id === loketId) ?? null;
  const layananAktif = loketAktif
    ? state.layanan.find((l) => l.id === loketAktif.layanan_id) ?? null
    : null;

  const sekarang =
    state.perLoket.find((p) => p.loket_id === loketId && p.status === "Dipanggil") ??
    null;

  const antreanLoket = loketAktif
    ? state.menunggu.filter((m) => m.layanan_id === loketAktif.layanan_id)
    : [];

  function sesiHilang(json: Hasil): boolean {
    if (!json.perluMasuk) return false;
    window.location.href = "/masuk?alasan=sesi-berakhir";
    return true;
  }

  const bunyikan = useCallback(
    (a: Antrian) => {
      if (!suaraAktif) return;
      const prefix =
        state.layanan.find((l) => l.id === a.layanan_id)?.prefix ??
        a.prefix ??
        a.kode.split("-")[0];
      const namaLoket =
        a.nama_loket ?? loket.find((l) => l.id === a.loket_id)?.nama ?? null;
      const namaLayanan = state.layanan.find((l) => l.id === a.layanan_id)?.nama ?? null;
      ucapkan(teksPanggilan(prefix, a.nomor, namaLoket, namaLayanan));
    },
    [loket, state.layanan, suaraAktif]
  );

  async function panggil() {
    if (!loketId) {
      setGalat("Pilih loket lebih dulu.");
      return;
    }
    setSibuk("panggil");
    setGalat("");
    setPesan("");
    try {
      const res = await fetch("/api/antrian/panggil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loket_id: loketId }),
      });
      const json = (await res.json()) as Hasil;
      if (!res.ok || !json.ok) {
        if (sesiHilang(json)) return;
        setGalat(json.pesan || "Panggilan gagal.");
        return;
      }
      if (json.antrian) {
        setPesan(`Memanggil ${json.antrian.kode} ke ${loketAktif?.nama ?? "loket"}.`);
        bunyikan({ ...json.antrian, nama_loket: loketAktif?.nama ?? null } as Antrian);
      }
      const refresh = await fetch("/api/antrian/state", { cache: "no-store" });
      if (refresh.ok) setState((await refresh.json()) as StateAntrian);
    } catch {
      setGalat("Tidak bisa menghubungi server.");
    } finally {
      setSibuk("");
    }
  }

  async function ulang() {
    if (!sekarang) return;
    setSibuk("ulang");
    setGalat("");
    try {
      const res = await fetch("/api/antrian/panggil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aksi: "ulang", antrian_id: sekarang.id }),
      });
      const json = (await res.json()) as Hasil;
      if (!res.ok || !json.ok) {
        if (sesiHilang(json)) return;
        setGalat(json.pesan || "Panggilan ulang gagal.");
        return;
      }
      setPesan(`Mengulang panggilan ${sekarang.kode}.`);
      bunyikan({ ...sekarang, nama_loket: loketAktif?.nama ?? sekarang.nama_loket });
    } catch {
      setGalat("Tidak bisa menghubungi server.");
    } finally {
      setSibuk("");
    }
  }

  async function selesai() {
    if (!sekarang) return;
    setSibuk("selesai");
    setGalat("");
    try {
      const res = await fetch("/api/antrian/selesai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ antrian_id: sekarang.id }),
      });
      const json = (await res.json()) as Hasil;
      if (!res.ok || !json.ok) {
        if (sesiHilang(json)) return;
        setGalat(json.pesan || "Gagal menandai selesai.");
        return;
      }
      setPesan(`${sekarang.kode} ditandai selesai.`);
      const refresh = await fetch("/api/antrian/state", { cache: "no-store" });
      if (refresh.ok) setState((await refresh.json()) as StateAntrian);
    } catch {
      setGalat("Tidak bisa menghubungi server.");
    } finally {
      setSibuk("");
    }
  }

  if (loket.length === 0) {
    return (
      <div className="panel p-6">
        <p className="text-sm font-medium text-ink">Belum ada loket aktif.</p>
        <p className="mt-1 text-sm text-ink-2">
          Tambahkan loket pada tabel `loket` di database sebelum memanggil antrean.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label">Loket kamu</span>
          {loket.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLoketId(l.id)}
              aria-pressed={l.id === loketId}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                l.id === loketId
                  ? "border-amber bg-amber/12 text-amber"
                  : "border-line-2 text-ink-2 hover:border-blue hover:text-ink"
              }`}
            >
              {l.nama}
            </button>
          ))}
        </div>

        <div className="panel mt-4 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <p className="label">Sedang dipanggil</p>
            <p className="text-xs text-ink-3">
              {layananAktif ? layananAktif.nama : "Pilih loket"}
            </p>
          </div>

          {sekarang ? (
            <>
              <p className="num mt-3 text-[4.5rem] font-medium leading-none tracking-tight text-ink sm:text-[6rem]">
                {sekarang.kode}
              </p>
              <p className="mt-3 text-sm text-ink-2">
                Nomor {sekarang.nomor} · panggilan ke-{sekarang.panggilan} ·{" "}
                {sekarang.status}
              </p>
            </>
          ) : (
            <div className="py-8">
              <p className="text-sm font-medium text-ink">Belum ada nomor dipanggil.</p>
              <p className="mt-1 text-sm text-ink-2">
                Tekan Panggil berikutnya untuk mengambil nomor paling awal dari
                antrean {layananAktif?.nama ?? "layanan ini"}.
              </p>
            </div>
          )}

          <div className="mt-6 grid gap-2 sm:grid-cols-4">
            <button
              type="button"
              className="btn btn-primary sm:col-span-4"
              onClick={panggil}
              disabled={sibuk !== ""}
            >
              {sibuk === "panggil" ? "Memanggil..." : "Panggil berikutnya"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={ulang}
              disabled={!sekarang || sibuk !== ""}
            >
              {sibuk === "ulang" ? "Mengulang..." : "Ulangi panggilan"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={selesai}
              disabled={!sekarang || sibuk !== ""}
            >
              {sibuk === "selesai" ? "Menyimpan..." : "Tandai selesai"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSuaraAktif((v) => !v);
                if (!suaraAktif) ucapkan("Suara panggilan aktif.");
              }}
              aria-pressed={suaraAktif}
              disabled={dukungan === false}
            >
              {dukungan === false
                ? "Suara tidak didukung"
                : suaraAktif
                  ? "Suara aktif"
                  : "Suara mati"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => ucapkan(CONTOH_PANGGILAN)}
              disabled={dukungan === false}
            >
              Uji suara
            </button>
          </div>

          {dukungan === false ? (
            <p className="mt-4 rounded-md border border-line-2 bg-panel-2 px-3 py-2 text-xs leading-relaxed text-ink-2">
              Peramban ini tidak mendukung Web Speech API. Panggilan tetap tercatat
              dan muncul di layar, tetapi tidak dibacakan. Gunakan Chrome, Edge,
              atau Safari versi terbaru untuk panggilan suara Bahasa Indonesia.
            </p>
          ) : null}

          {pesan ? (
            <p role="status" className="mt-4 rounded-md border border-blue/40 bg-blue/10 px-3 py-2 text-sm text-blue">
              {pesan}
            </p>
          ) : null}
          {galat ? (
            <p role="alert" className="mt-4 rounded-md border border-orange/40 bg-orange/10 px-3 py-2 text-sm text-orange">
              {galat}
            </p>
          ) : null}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="panel p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="label">Antrean menunggu</p>
            <p className="num text-xs text-ink-3">{antreanLoket.length} nomor</p>
          </div>
          {antreanLoket.length === 0 ? (
            <p className="mt-4 text-sm text-ink-2">
              Tidak ada antrean menunggu di layanan ini. Nomor baru dari halaman
              publik akan muncul otomatis.
            </p>
          ) : (
            <ol className="mt-4 divide-y divide-line">
              {antreanLoket.slice(0, 12).map((m, i) => (
                <li key={m.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="flex items-baseline gap-3">
                    <span className="num text-xs text-ink-3">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="num text-sm text-ink">{m.kode}</span>
                  </span>
                  <span className="num text-xs text-ink-3">
                    {new Date(m.diambil_pada).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="panel mt-4 p-5">
          <p className="label">Ringkasan layanan</p>
          <ul className="mt-3 space-y-2">
            {state.layanan.map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-ink-2">{l.nama}</span>
                <span className="num text-xs text-ink-3">
                  {l.menunggu} menunggu · {l.sedang?.kode ?? "belum dipanggil"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-ink-3">
            Papan ini memperbarui data setiap tiga detik. Panggilan suara memakai
            suara Bahasa Indonesia dari peramban petugas.
          </p>
        </div>
      </div>
    </div>
  );
}
