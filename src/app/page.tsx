import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { AmbilNomor } from "@/components/ambil-nomor";
import { getState } from "@/lib/data";
import { tanggalPanjang } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ambil nomor antrian dan panggilan suara",
  description:
    "Ambil nomor antrian dari ponsel, pantau layar display, dan dengarkan panggilan suara Bahasa Indonesia. Multi loket untuk poli umum, farmasi, dan administrasi.",
  alternates: { canonical: "/" },
};

export default async function Beranda() {
  const state = await getState();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Antrian KodeLokal",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://antrian.kodelokal.store",
    description:
      "Sistem antrian multi loket dengan pemanggilan suara Bahasa Indonesia, layar display realtime, dan panel petugas.",
    provider: {
      "@type": "Organization",
      name: "KodeLokal",
      url: "https://kodelokal.store",
    },
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="konten" className="flex-1">
        <section className="border-b border-line">
          <div className="wrap grid gap-10 py-10 lg:grid-cols-12 lg:gap-12 lg:py-16">
            <div className="lg:col-span-6">
              <p className="label">Antrian loket · KodeLokal</p>
              <h1 className="mt-4 max-w-[18ch] text-[2.2rem] font-semibold leading-[1.06] text-ink sm:text-[3rem] lg:text-[3.5rem]">
                Ambil nomor, duduk, tunggu dipanggil.
              </h1>
              <p className="mt-5 max-w-[52ch] text-[1.0625rem] leading-relaxed text-ink-2">
                Tidak perlu berdiri di depan loket untuk tahu giliran. Nomor dibuat
                dari ponsel, layar ruang tunggu menampilkan panggilan, dan suara
                Bahasa Indonesia membacakan nomor beserta loket tujuan.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/display" className="btn btn-outline">
                  Buka layar antrian
                </Link>
                <Link href="/dashboard" className="btn btn-outline">
                  Panel petugas
                </Link>
              </div>

              <div className="mt-10">
                <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
                  <p className="label">Sedang dilayani</p>
                  <p className="num text-xs text-ink-3">
                    {state.totalMenunggu} menunggu · {tanggalPanjang(new Date())}
                  </p>
                </div>
                {state.layanan.every((l) => !l.sedang) ? (
                  <p className="mt-4 text-sm text-ink-2">
                    Belum ada nomor yang dipanggil hari ini. Ambil nomor untuk
                    memulai antrean.
                  </p>
                ) : (
                  <ul className="mt-1 divide-y divide-line">
                    {state.layanan.map((l) => (
                      <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                        <span className="text-sm text-ink-2">{l.nama}</span>
                        <span className="flex items-baseline gap-3">
                          <span className="num text-lg text-ink">
                            {l.sedang?.kode ?? "—"}
                          </span>
                          <span className="num w-16 text-right text-xs text-ink-3">
                            {l.sedang?.nama_loket ?? ""}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6">
              <AmbilNomor layanan={state.layanan} />
              <p className="mt-3 text-xs leading-relaxed text-ink-3">
                Data demo portofolio KodeLokal. Nomor yang kamu ambil tersimpan di
                database demo, bukan antrean layanan publik sungguhan.
              </p>
            </div>
          </div>
        </section>

        <section className="wrap py-12 lg:py-16">
          <p className="label">Cara kerja</p>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
            {[
              {
                judul: "Ambil nomor",
                isi: "Pilih layanan. Sistem memberi nomor berurutan per layanan, jadi antrean farmasi tidak bercampur dengan poli umum.",
              },
              {
                judul: "Tunggu panggilan",
                isi: "Layar ruang tunggu menampilkan nomor yang dipanggil beserta loketnya. Suara membacakan nomor yang sama.",
              },
              {
                judul: "Menuju loket",
                isi: "Petugas menekan panggil berikutnya dari panel. Nomor yang sama bisa diulang bila pasien belum datang.",
              },
            ].map((langkah, i) => (
              <li key={langkah.judul} className="bg-panel p-6">
                <p className="num text-xs text-amber">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 text-base font-semibold text-ink">{langkah.judul}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{langkah.isi}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-line">
          <div className="wrap flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="label">Panel petugas</p>
              <h2 className="mt-2 max-w-[26ch] text-2xl font-semibold text-ink">
                Panggil, ulangi, lalu tandai selesai.
              </h2>
              <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-ink-2">
                Panel menempel pada loket yang dipilih, jadi dua petugas di layanan
                yang sama tidak memanggil nomor yang sama.
              </p>
            </div>
            <Link href="/dashboard" className="btn btn-primary">
              Masuk panel petugas
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="wrap flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/logo-full-dark.png"
              alt="KodeLokal"
              width={931}
              height={358}
              className="h-6 w-auto"
            />
            <span className="text-xs text-ink-3">Mitra Digital Anda</span>
          </div>
          <p className="num text-xs text-ink-3">© 2026 KodeLokal · antrian.kodelokal.store</p>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
