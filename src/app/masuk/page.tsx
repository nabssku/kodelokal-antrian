import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Masuk petugas",
  description: "Halaman masuk panel antrian petugas dengan SSO KodeLokal.",
  robots: { index: false, follow: false },
};

export default async function HalamanMasuk({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const alasan = typeof params.alasan === "string" ? params.alasan : "";
  const ssoTerdaftar = Boolean(process.env.SSO_CLIENT_ID);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main id="konten" className="wrap max-w-xl py-14 lg:py-20">
        <p className="label">Area petugas</p>
        <h1 className="mt-3 text-[2rem] font-semibold leading-tight text-ink sm:text-[2.4rem]">
          Masuk panel antrian
        </h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-2">
          Panel panggilan hanya untuk petugas loket. Autentikasi memakai SSO
          KodeLokal, dan hak akses mengikuti peran aplikasi pada akun petugas.
        </p>

        <div className="panel mt-8 p-6">
          {ssoTerdaftar ? (
            <>
              <p className="text-sm text-ink-2">
                Kamu akan diarahkan ke auth.kodelokal.store untuk memilih akun.
              </p>
              <a
                href="/api/auth/login?returnTo=/dashboard"
                className="btn btn-primary mt-5 w-full"
              >
                Masuk dengan SSO KodeLokal
              </a>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-ink">
                SSO: kode siap, client app belum terdaftar.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Alur OAuth 2.1 + PKCE sudah terpasang pada
                <span className="num"> /api/auth </span>
                dan halaman ini menunggu
                <span className="num"> SSO_CLIENT_ID </span>
                serta
                <span className="num"> SSO_CLIENT_SECRET </span>
                dari admin SSO KodeLokal.
              </p>
              {alasan === "sesi-berakhir" ? (
                <p className="mb-4 rounded-md border border-amber/40 bg-amber/10 px-3 py-2 text-xs text-amber">
                  Sesi petugas sebelumnya sudah tidak berlaku dan cookie lamanya
                  sudah dibersihkan. Silakan masuk lagi.
                </p>
              ) : null}
              {alasan === "sso-belum-terdaftar" ? (
                <p className="mt-4 rounded-md border border-amber/40 bg-amber/10 px-3 py-2 text-xs text-amber">
                  Permintaan masuk dialihkan ke halaman ini karena client SSO
                  belum terdaftar. Tidak ada kredensial yang dikarang.
                </p>
              ) : null}
              <a
                href="/api/auth/demo?returnTo=/dashboard"
                className="btn btn-primary mt-5 w-full"
              >
                Masuk mode demo
              </a>
              <p className="mt-3 text-xs leading-relaxed text-ink-3">
                Mode demo hanya aktif selama client SSO belum diisi. Setelah
                kredensial terpasang, route demo menolak dan panel kembali
                sepenuhnya di balik SSO.
              </p>
            </>
          )}
          <Link href="/" className="mt-6 inline-block text-sm text-ink-3 hover:text-ink">
            Kembali ke halaman antrian
          </Link>
        </div>
      </main>
    </div>
  );
}
