import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, decryptSessionCookie } from "@/lib/session";

export const metadata: Metadata = {
  title: "Panel petugas",
  robots: { index: false, follow: false },
};

export default async function LayoutDashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const session = await decryptSessionCookie(cookie);

  if (!session?.user) {
    // Cookie ada tapi tidak terbaca: bersihkan dulu lewat rute khusus agar
    // tidak tersisa cookie mati yang membuat API membalas 401 terus-menerus.
    redirect(cookie ? "/api/auth/reset?returnTo=/dashboard" : "/masuk");
  }

  const user = session.user;

  return (
    <div className="min-h-screen bg-void">
      <header className="border-b border-line bg-panel">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Kembali ke halaman publik">
              <Image
                src="/brand/logo-full-dark.png"
                alt="KodeLokal"
                width={931}
                height={358}
                className="h-6 w-auto"
              />
            </Link>
            <span className="h-5 w-px bg-line-2" aria-hidden="true" />
            <span className="text-sm font-medium text-ink-2">Panel petugas</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/display" className="btn btn-ghost text-sm">
              Layar antrian
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-ink">{user.name}</p>
              <p className="text-xs text-ink-3">{user.email}</p>
            </div>
            <a href="/api/auth/logout" className="btn btn-outline text-sm">
              Keluar
            </a>
          </div>
        </div>
      </header>
      <main id="konten" className="wrap py-7 lg:py-9">
        {children}
      </main>
    </div>
  );
}
