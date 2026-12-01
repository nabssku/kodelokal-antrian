import type { Layanan, Loket, StateAntrian } from "./types";

export const DEMO_LAYANAN: Layanan[] = [
  { id: 1, kode: "umum", nama: "Poli Umum", prefix: "A", deskripsi: "Pemeriksaan dokter umum dan rujukan lanjutan", estimasi_menit: 8 },
  { id: 2, kode: "farmasi", nama: "Farmasi", prefix: "F", deskripsi: "Pengambilan obat resep dan konsultasi apoteker", estimasi_menit: 5 },
  { id: 3, kode: "admin", nama: "Administrasi", prefix: "B", deskripsi: "Pendaftaran, klaim asuransi, dan surat keterangan", estimasi_menit: 6 },
];

export const DEMO_LOKET: Loket[] = [
  { id: 1, nama: "Loket 1", layanan_id: 1, petugas: "Rani", aktif: true },
  { id: 2, nama: "Loket 2", layanan_id: 1, petugas: "Hadi", aktif: true },
  { id: 3, nama: "Loket 3", layanan_id: 2, petugas: "Wulan", aktif: true },
  { id: 4, nama: "Loket 4", layanan_id: 3, petugas: "Yusuf", aktif: true },
];

export const DEMO_STATE: StateAntrian = {
  waktu: new Date().toISOString(),
  layanan: [
    {
      ...DEMO_LAYANAN[0],
      menunggu: 3,
      sedang: {
        id: 5, kode: "A-005", nomor: 5, layanan_id: 1, loket_id: 1, status: "Dipanggil",
        tanggal: new Date().toISOString().slice(0, 10), diambil_pada: new Date().toISOString(),
        dipanggil_pada: new Date().toISOString(), selesai_pada: null, panggilan: 1,
        nama_loket: "Loket 1",
      },
    },
    {
      ...DEMO_LAYANAN[1],
      menunggu: 1,
      sedang: {
        id: 12, kode: "F-003", nomor: 3, layanan_id: 2, loket_id: 3, status: "Dilayani",
        tanggal: new Date().toISOString().slice(0, 10), diambil_pada: new Date().toISOString(),
        dipanggil_pada: new Date().toISOString(), selesai_pada: null, panggilan: 1,
        nama_loket: "Loket 3",
      },
    },
    {
      ...DEMO_LAYANAN[2],
      menunggu: 1,
      sedang: {
        id: 15, kode: "B-002", nomor: 2, layanan_id: 3, loket_id: 4, status: "Dipanggil",
        tanggal: new Date().toISOString().slice(0, 10), diambil_pada: new Date().toISOString(),
        dipanggil_pada: new Date().toISOString(), selesai_pada: null, panggilan: 1,
        nama_loket: "Loket 4",
      },
    },
  ],
  loket: DEMO_LOKET,
  menunggu: [],
  perLoket: [],
  terakhir: null,
  totalMenunggu: 5,
};
