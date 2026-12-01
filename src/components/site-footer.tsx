import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-sm font-semibold text-ink">SIMRS Rekam</p>
          <p className="mt-2 max-w-[30ch] text-sm leading-relaxed text-ink-2">
            Sistem informasi manajemen rumah sakit dari KodeLokal. Dibangun dengan
            Next.js, PostgreSQL Neon, dan SSO KodeLokal.
          </p>
        </div>
        <div>
          <p className="label">Navigasi</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            <li><Link href="/layanan" className="hover:text-brand-dark">Layanan</Link></li>
            <li><Link href="/dokter" className="hover:text-brand-dark">Dokter</Link></li>
            <li><Link href="/jadwal" className="hover:text-brand-dark">Jadwal poli</Link></li>
            <li><Link href="/daftar" className="hover:text-brand-dark">Pendaftaran pasien</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Untuk petugas</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            <li><Link href="/dashboard" className="hover:text-brand-dark">Dashboard</Link></li>
            <li><Link href="/dashboard/pasien" className="hover:text-brand-dark">Data pasien</Link></li>
            <li><Link href="/dashboard/pendaftaran" className="hover:text-brand-dark">Pendaftaran hari ini</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Keterangan</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Seluruh nama pasien, dokter, dan catatan medis di situs ini adalah data
            demo untuk keperluan portofolio, bukan pasien sungguhan.
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-2 py-5 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="num">© 2026 KodeLokal · rs.kodelokal.store</p>
          <p>Mitra Digital Anda</p>
        </div>
      </div>
    </footer>
  );
}
