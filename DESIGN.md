# DESIGN: Antrian KodeLokal

Arah desain ditetapkan sebelum membangun, mengikuti antislop v4.0.1 mode during.

## Identitas
Papan keberangkatan di bandara, bukan dashboard SaaS. Nominator utama adalah
angka: besar, monospaced, dan terbaca dari jarak beberapa meter. Latar gelap
dipilih karena layar ruang tunggu sering menyala sepanjang hari dan teks terang
di latar gelap lebih nyaman dilihat dari jauh.

Kata kunci: papan informasi, tegas, cepat dibaca, satu warna aksen.

## Palet
| Peran | Nilai | Alasan |
|---|---|---|
| Latar | `#08131f` | Gelap, kontras tinggi untuk layar display |
| Panel | `#0f2033` | Pemisahan blok tanpa bayangan |
| Garis | `#94c5eb24` | Batas halus, tidak bersaing dengan angka |
| Teks utama | `#eef5fb` | Kontras 16:1 di atas latar |
| Teks sekunder | `#a8c2d8` | Keterangan, tetap di atas 7:1 |
| Aksen panggilan | `#fbbf4d` | Hanya untuk nomor aktif, tombol utama, status suara |
| Biru tautan | `#56b0ec` | Tautan dan penanda informasi |

Aksen amber dipakai terbatas supaya nomor yang dipanggil selalu jadi hal pertama
yang terlihat. Bila semua elemen berwarna, tidak ada yang menonjol.

## Tipografi
- JetBrains Mono untuk semua nomor antrian, kode, jam, dan angka statistik.
  Ukuran nomor di display mencapai 8rem pada layar besar.
- Plus Jakarta Sans untuk judul dan penjelasan.
- Huruf besar dengan tracking lebar untuk label bagian (`SEDANG DIPANGGIL`).

## Tata letak
- Display: satu baris tiga panel setara, satu panel per layanan. Di layar sempit
  panel menumpuk vertikal.
- Beranda: dua kolom, teks di kiri dan form di kanan; form menjadi kartu tiket
  setelah nomor berhasil dibuat.
- Panel petugas: kartu panggilan besar di kiri, daftar antrean di kanan.
- Lebar konten maksimum 74rem; display memakai lebar penuh.

## Elemen khas
- Tiket dengan garis putus-putus dan sobekan setengah lingkaran.
- Nomor berikutnya selalu ditampilkan kecil di bawah panel, seperti papan
  keberangkatan yang menunjukkan antrean setelahnya.
- Tombol "Layar penuh" untuk mode TV.

## Yang sengaja tidak dipakai
- Ilustrasi orang atau ikon antrean generik.
- Animasi berlebihan pada angka; hanya denyut halus pada status suara.
- Statistik karangan seperti "dipercaya 10.000 loket".

## Status dan keadaan
- Display punya keadaan belum ada panggilan, koneksi terputus, dan suara belum aktif.
- Panel punya keadaan kosong (tidak ada nomor menunggu), memproses, dan gagal.
- Form punya keadaan mengirim, gagal, dan tiket berhasil.
- Suara tidak berbunyi sebelum pengguna menekan tombol aktifkan, sesuai kebijakan peramban.

## Aksesibilitas
- Kontras teks minimal 4.5:1; angka besar jauh di atas ambang.
- Setiap tombol punya label teks, bukan hanya ikon.
- Status dibedakan teks dan warna.
- Semua kontrol dapat dijangkau keyboard; fokus terlihat dengan garis amber.
