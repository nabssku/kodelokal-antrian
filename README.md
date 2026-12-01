# Antrian KodeLokal

Sistem antrian multi loket dengan pemanggilan suara Bahasa Indonesia untuk
portofolio KodeLokal. Live: https://antrian.kodelokal.store

## Fitur
- Ambil nomor dari ponsel, nomor berurutan per layanan per hari.
- Tiket berisi nomor, perkiraan tunggu, jumlah antrean di depan, dan tujuan loket.
- Layar display realtime (polling 2 detik) dengan nomor aktif, loket, dan antrean berikutnya.
- Panggilan suara `id-ID` memakai Web Speech API (`speechSynthesis`), lengkap dengan
  tombol aktifkan suara karena peramban memblokir audio sebelum interaksi.
- Panel petugas: pilih loket, panggil berikutnya, ulangi panggilan, tandai selesai.
- Dashboard di balik SSO KodeLokal; data disimpan di Neon Postgres.
- SEO: metadata, `sitemap.ts`, `robots.ts`, JSON-LD, OG/Twitter image.

## Stack
- Next.js 16.4.6 (App Router), React 19, TypeScript, Tailwind CSS 4.
- Neon Postgres lewat `@neondatabase/serverless`.
- `jose` untuk sesi dan verifikasi id_token SSO.

## Menjalankan lokal
```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL dan SESSION_SECRET
npm run dev
```
Tanpa `DATABASE_URL`, halaman publik memakai data contoh dari `src/lib/demo.ts`
dan formulir mengembalikan nomor demo.

## Struktur
```
src/app/page.tsx             ambil nomor + ringkasan layanan
src/app/display              layar antrian (client, polling)
src/app/dashboard            panel petugas (SSO)
src/app/api/antrian          state, ambil nomor, panggil/ulang, selesai
src/lib/speech.ts            Web Speech API id-ID + angka ke kata
src/lib/data.ts              query Neon dan aturan antrean
src/proxy.ts                 proteksi /dashboard dan /admin
```

## Basis data
Tabel: `layanan`, `loket`, `antrian`, `users`. Skema dan data demo sudah
diterapkan pada database `antrian` di project Neon `kodelokal-portfolio`.

Aturan penting: pengambilan nomor berikutnya memakai
`for update skip locked` sehingga dua petugas tidak memanggil nomor yang sama.

## Panggilan suara
`ucapkan()` memilih voice `id-ID` bila tersedia, lalu membacakan teks seperti
"Nomor antrian, A, lima, silakan menuju Loket 1, untuk layanan Poli Umum."
Angka diubah ke kata Bahasa Indonesia oleh `nomorKeKata()`.

## Status SSO
Kode integrasi siap. Client SSO untuk `antrian.kodelokal.store` belum didaftarkan,
jadi `SSO_CLIENT_ID` dan `SSO_CLIENT_SECRET` masih kosong. Tombol Masuk mengarah
ke halaman penjelasan, bukan kredensial palsu. Panel bisa dibuka dengan mode demo
selama client SSO belum diisi.

## Data
Seluruh nomor, petugas, dan loket pada demo ini adalah data contoh.
