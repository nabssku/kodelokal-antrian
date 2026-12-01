import type { Metadata } from "next";
import { DisplayBoard } from "@/components/display-board";
import { getState } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Layar antrian",
  description:
    "Layar ruang tunggu yang menampilkan nomor dipanggil, loket tujuan, dan antrean berikutnya dengan panggilan suara Bahasa Indonesia.",
  alternates: { canonical: "/display" },
};

export default async function HalamanDisplay() {
  const state = await getState();
  return <DisplayBoard awal={state} />;
}
