/**
 * Pemanggilan suara memakai Web Speech API (speechSynthesis) dengan locale id-ID.
 * Dipanggil dari komponen client setelah interaksi pengguna pertama.
 */

const SATUAN = [
  "nol",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
];

export function nomorKeKata(nomor: number): string {
  const n = Math.abs(Math.trunc(nomor));
  if (n < 10) return SATUAN[n];
  if (n === 10) return "sepuluh";
  if (n === 11) return "sebelas";
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  if (n < 100) {
    const puluh = Math.floor(n / 10);
    const sisa = n % 10;
    return `${SATUAN[puluh]} puluh${sisa ? ` ${SATUAN[sisa]}` : ""}`;
  }
  if (n < 200) return `seratus${n > 100 ? ` ${nomorKeKata(n - 100)}` : ""}`;
  if (n < 1000) {
    const ratus = Math.floor(n / 100);
    const sisa = n % 100;
    return `${SATUAN[ratus]} ratus${sisa ? ` ${nomorKeKata(sisa)}` : ""}`;
  }
  return String(n);
}

export function teksPanggilan(
  prefix: string,
  nomor: number,
  loket: string | null | undefined,
  layanan?: string | null
): string {
  const bagian = [
    "Nomor antrian",
    prefix,
    nomorKeKata(nomor),
  ];
  if (loket) bagian.push(`silakan menuju ${loket}`);
  else bagian.push("silakan menuju loket");
  if (layanan) bagian.push(`untuk layanan ${layanan}`);
  return `${bagian.join(", ")}.`;
}

export function suaraIndonesia(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const daftar = window.speechSynthesis.getVoices();
  return (
    daftar.find((v) => v.lang?.toLowerCase() === "id-id") ??
    daftar.find((v) => v.lang?.toLowerCase().startsWith("id")) ??
    null
  );
}

export function ucapkan(teks: string): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(teks);
  const suara = suaraIndonesia();
  if (suara) utter.voice = suara;
  utter.lang = suara?.lang ?? "id-ID";
  utter.rate = 0.92;
  utter.pitch = 1;
  utter.volume = 1;
  synth.speak(utter);
  return true;
}

/** Cek dukungan Web Speech API di peramban. */
export function dukunganSuara(): boolean {
  if (typeof window === "undefined") return false;
  return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/** Kalimat contoh untuk tombol uji suara. */
export const CONTOH_PANGGILAN =
  "Uji suara. Nomor antrian, A, satu, silakan menuju Loket satu, untuk layanan Poli Umum.";
