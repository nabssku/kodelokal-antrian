import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-void/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" aria-label="Antrian KodeLokal, beranda">
          <Image
            src="/brand/logo-full-dark.png"
            alt="KodeLokal"
            width={931}
            height={358}
            priority
            className="h-7 w-auto"
          />
          <span className="hidden h-5 w-px bg-line-2 sm:block" aria-hidden="true" />
          <span className="hidden text-[0.8125rem] font-medium text-ink-2 sm:block">
            Antrian
          </span>
        </Link>
        <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
          <Link href="/display" className="btn btn-ghost text-sm">
            Layar antrian
          </Link>
          <Link href="/dashboard" className="btn btn-outline text-sm">
            Panel petugas
          </Link>
        </nav>
      </div>
    </header>
  );
}
