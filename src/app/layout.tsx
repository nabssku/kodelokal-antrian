import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://antrian.kodelokal.store";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Antrian KodeLokal · Nomor antrian dan panggilan suara",
    template: "%s · Antrian KodeLokal",
  },
  description:
    "Sistem antrian multi loket dengan pemanggilan suara Bahasa Indonesia. Ambil nomor dari ponsel, petugas memanggil lewat panel, layar display menampilkan antrean secara realtime.",
  applicationName: "Antrian KodeLokal",
  keywords: [
    "sistem antrian",
    "nomor antrian online",
    "pemanggilan suara",
    "antrian loket",
    "display antrian",
    "KodeLokal",
  ],
  authors: [{ name: "KodeLokal" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Antrian KodeLokal",
    url: siteUrl,
    title: "Antrian KodeLokal · Ambil nomor, dipanggil dengan suara",
    description:
      "Antrian multi loket dengan panggilan suara Bahasa Indonesia dan layar display realtime.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Antrian KodeLokal",
    description:
      "Ambil nomor dari ponsel, petugas memanggil, layar menampilkan giliran.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08131f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
