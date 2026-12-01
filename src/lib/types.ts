export type Layanan = {
  id: number;
  kode: string;
  nama: string;
  prefix: string;
  deskripsi: string | null;
  estimasi_menit: number;
};

export type Loket = {
  id: number;
  nama: string;
  layanan_id: number;
  petugas: string | null;
  aktif: boolean;
};

export type Antrian = {
  id: number;
  kode: string;
  nomor: number;
  layanan_id: number;
  loket_id: number | null;
  status: string;
  tanggal: string;
  diambil_pada: string;
  dipanggil_pada: string | null;
  selesai_pada: string | null;
  panggilan: number;
  nama_loket?: string | null;
  nama_layanan?: string;
  prefix?: string;
};

export type LayananState = Layanan & {
  menunggu: number;
  sedang: Antrian | null;
};

export type StateAntrian = {
  waktu: string;
  layanan: LayananState[];
  loket: Loket[];
  menunggu: Antrian[];
  perLoket: Antrian[];
  terakhir: Antrian | null;
  totalMenunggu: number;
};
