# PRD: Antrian KodeLokal (antrian.kodelokal.store)

## 1. Latar belakang
Loket layanan dengan satu baris antrean membuat pasien atau pengunjung harus
berdiri dekat loket untuk tahu giliran. Sistem ini memisahkan tiga hal yang
sering tercampur: pengambilan nomor, pemanggilan oleh petugas, dan informasi
giliran untuk orang di ruang tunggu.

## 2. Pengguna
| Peran | Kebutuhan utama |
|---|---|
| Pengunjung | Mengambil nomor dari ponsel dan tahu perkiraan tunggu |
| Petugas loket | Memanggil nomor berikutnya, mengulang panggilan, menandai selesai |
| Ruang tunggu | Layar besar yang menampilkan nomor dan loket, plus panggilan suara |

## 3. Ruang lingkup versi 1
### Publik (tanpa login)
- Beranda: pilihan layanan, tombol ambil nomor, ringkasan nomor yang sedang dilayani.
- Tiket: nomor, layanan, perkiraan tunggu, jumlah antrean di depan, tujuan loket.
- Layar display: tiga panel layanan, nomor aktif, loket, sisa antrean, nomor berikutnya.
- Panggilan suara Bahasa Indonesia lewat Web Speech API (`id-ID`), tombol aktifkan suara.

### Panel petugas (di balik SSO)
- Pilih loket, lihat nomor yang sedang dipanggil di loket itu.
- Panggil berikutnya, ulangi panggilan, tandai selesai.
- Daftar antrean menunggu pada layanan loket tersebut.
- Ringkasan seluruh layanan.

## 4. Aturan antrean
- Nomor berurutan per layanan per hari, dengan prefiks layanan (`A`, `F`, `B`).
- Nomor baru berstatus `Menunggu`.
- Panggil berikutnya mengambil nomor `Menunggu` paling awal pada layanan loket,
  mengubahnya menjadi `Dipanggil`, dan menambah penghitung panggilan.
- Nomor yang sebelumnya `Dipanggil` di loket yang sama menjadi `Dilayani`.
- Ulangi panggilan menaikkan penghitung panggilan sehingga layar bersuara lagi.
- Tandai selesai mengubah status menjadi `Selesai`.
- Pengambilan nomor berikutnya memakai `for update skip locked` supaya dua petugas
  tidak mendapat nomor yang sama.

## 5. Di luar ruang lingkup
Login pengunjung, reservasi jam, SMS atau WhatsApp, integrasi layar fisik, dan
laporan statistik historis.

## 6. Kriteria selesai
- Ambil nomor menyimpan ke Neon dan mengembalikan nomor unik per layanan.
- Panel petugas bisa memanggil, mengulang, dan menyelesaikan antrean.
- Display memperbarui data tiap dua detik tanpa memuat ulang halaman.
- Panggilan suara berbunyi dalam Bahasa Indonesia setelah suara diaktifkan.
- Responsif di mobile, tablet, dan desktop.
- SEO: metadata, sitemap, robots, JSON-LD, OG image.
- `npm run build` lolos.
