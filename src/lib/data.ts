import { ambil, getSql } from "./db";
import { DEMO_LAYANAN, DEMO_LOKET, DEMO_STATE } from "./demo";
import { padNomor } from "./format";
import type { Antrian, Layanan, LayananState, Loket, StateAntrian } from "./types";

export async function getLayanan(): Promise<Layanan[]> {
  const sql = getSql();
  if (!sql) return DEMO_LAYANAN;
  try {
    return await ambil<Layanan>(
      sql`select id, kode, nama, prefix, deskripsi, estimasi_menit
          from layanan order by id asc`
    );
  } catch (err) {
    console.error("[layanan]", err instanceof Error ? err.message : err);
    return DEMO_LAYANAN;
  }
}

export async function getLoket(): Promise<Loket[]> {
  const sql = getSql();
  if (!sql) return DEMO_LOKET;
  try {
    return await ambil<Loket>(
      sql`select id, nama, layanan_id, petugas, aktif
          from loket where aktif = true order by id asc`
    );
  } catch (err) {
    console.error("[loket]", err instanceof Error ? err.message : err);
    return DEMO_LOKET;
  }
}

export async function getState(): Promise<StateAntrian> {
  const sql = getSql();
  if (!sql) return { ...DEMO_STATE, waktu: new Date().toISOString() };

  try {
    const [layanan, loket, menunggu, sedang, perLoket, terakhir] = await Promise.all([
      ambil<LayananState>(sql`select l.id, l.kode, l.nama, l.prefix, l.deskripsi, l.estimasi_menit,
          (select count(*)::int from antrian a
             where a.layanan_id = l.id and a.tanggal = current_date and a.status = 'Menunggu') as menunggu
        from layanan l order by l.id asc`),
      ambil<Loket>(sql`select id, nama, layanan_id, petugas, aktif
        from loket where aktif = true order by id asc`),
      ambil<Antrian>(sql`select a.id, a.kode, a.nomor, a.layanan_id, a.loket_id, a.status, a.tanggal,
          a.diambil_pada, a.dipanggil_pada, a.selesai_pada, a.panggilan,
          l.nama as nama_layanan, l.prefix
        from antrian a join layanan l on l.id = a.layanan_id
        where a.tanggal = current_date and a.status = 'Menunggu'
        order by a.diambil_pada asc limit 40`),
      ambil<Antrian>(sql`select distinct on (a.layanan_id)
          a.id, a.kode, a.nomor, a.layanan_id, a.loket_id, a.status, a.tanggal,
          a.diambil_pada, a.dipanggil_pada, a.selesai_pada, a.panggilan,
          lk.nama as nama_loket
        from antrian a left join loket lk on lk.id = a.loket_id
        where a.tanggal = current_date and a.status in ('Dipanggil', 'Dilayani')
        order by a.layanan_id, a.dipanggil_pada desc nulls last`),
      ambil<Antrian>(sql`select a.id, a.kode, a.nomor, a.layanan_id, a.loket_id, a.status, a.tanggal,
          a.diambil_pada, a.dipanggil_pada, a.selesai_pada, a.panggilan,
          lk.nama as nama_loket, l.nama as nama_layanan, l.prefix
        from antrian a
        left join loket lk on lk.id = a.loket_id
        join layanan l on l.id = a.layanan_id
        where a.tanggal = current_date and a.status in ('Dipanggil', 'Dilayani') and a.loket_id is not null
        order by a.dipanggil_pada desc nulls last limit 20`),
      ambil<Antrian>(sql`select a.id, a.kode, a.nomor, a.layanan_id, a.loket_id, a.status, a.tanggal,
          a.diambil_pada, a.dipanggil_pada, a.selesai_pada, a.panggilan,
          lk.nama as nama_loket, l.nama as nama_layanan, l.prefix
        from antrian a
        left join loket lk on lk.id = a.loket_id
        join layanan l on l.id = a.layanan_id
        where a.tanggal = current_date and a.status in ('Dipanggil', 'Dilayani')
        order by a.dipanggil_pada desc nulls last limit 1`),
    ]);

    const petaSedang = new Map<number, Antrian>();
    for (const s of sedang) petaSedang.set(s.layanan_id, s);

    return {
      waktu: new Date().toISOString(),
      layanan: layanan.map((l) => ({
        ...l,
        menunggu: Number(l.menunggu),
        sedang: petaSedang.get(l.id) ?? null,
      })),
      loket,
      menunggu,
      perLoket,
      terakhir: terakhir[0] ?? null,
      totalMenunggu: layanan.reduce((total, l) => total + Number(l.menunggu), 0),
    };
  } catch (err) {
    console.error("[state]", err instanceof Error ? err.message : err);
    return { ...DEMO_STATE, waktu: new Date().toISOString() };
  }
}

const demoNomor: Record<number, number> = { 1: 10, 2: 5, 3: 4 };

export type HasilAmbil = {
  ok: boolean;
  kode?: string;
  nomor?: number;
  prefix?: string;
  layanan?: string;
  loket?: string;
  menunggu?: number;
  estimasi?: number;
  pesan?: string;
  modeDemo?: boolean;
};

export async function ambilNomor(layananId: number): Promise<HasilAmbil> {
  const sql = getSql();
  const layanan = (await getLayanan()).find((l) => l.id === layananId);
  if (!layanan) {
    return { ok: false, pesan: "Layanan tidak ditemukan." };
  }

  if (!sql) {
    const nomor = (demoNomor[layananId] ?? 0) + 1;
    demoNomor[layananId] = nomor;
    return {
      ok: true,
      kode: `${layanan.prefix}-${padNomor(nomor)}`,
      nomor,
      prefix: layanan.prefix,
      layanan: layanan.nama,
      loket: layanan.kode === "umum" ? "Loket 1 atau 2" : layanan.kode === "farmasi" ? "Loket 3" : "Loket 4",
      menunggu: nomor - 1,
      estimasi: Math.max(1, (nomor - 1) * layanan.estimasi_menit),
      modeDemo: true,
    };
  }

  try {
    const urut = await ambil<{ n: number }>(sql`select coalesce(max(nomor), 0) + 1 as n
      from antrian where tanggal = current_date and layanan_id = ${layananId}`);
    const nomor = Number(urut[0]?.n ?? 1);
    const kode = `${layanan.prefix}-${padNomor(nomor)}`;

    await sql`insert into antrian (kode, nomor, layanan_id, status, tanggal)
      values (${kode}, ${nomor}, ${layananId}, 'Menunggu', current_date)`;

    const sisa = await ambil<{ c: number }>(sql`select count(*)::int as c
      from antrian where tanggal = current_date and layanan_id = ${layananId} and status = 'Menunggu'`);
    const menunggu = Number(sisa[0]?.c ?? 1);

    const loket = await ambil<{ nama: string }>(sql`select nama from loket
      where layanan_id = ${layananId} and aktif = true order by id asc limit 1`);

    return {
      ok: true,
      kode,
      nomor,
      prefix: layanan.prefix,
      layanan: layanan.nama,
      loket: loket[0]?.nama ?? "loket layanan",
      menunggu: Math.max(0, menunggu - 1),
      estimasi: Math.max(1, (menunggu - 1) * layanan.estimasi_menit),
    };
  } catch (err) {
    console.error("[ambil]", err instanceof Error ? err.message : err);
    return { ok: false, pesan: "Nomor belum bisa dibuat. Coba lagi." };
  }
}

export type HasilPanggil = {
  ok: boolean;
  antrian?: Antrian;
  pesan?: string;
  kosong?: boolean;
};

export async function panggilBerikutnya(loketId: number): Promise<HasilPanggil> {
  const sql = getSql();
  if (!sql) {
    const loket = DEMO_LOKET.find((l) => l.id === loketId);
    if (!loket) return { ok: false, pesan: "Loket tidak dikenal." };
    return { ok: false, kosong: true, pesan: "Mode pratinjau: database belum terhubung." };
  }

  try {
    const info = await ambil<Loket>(sql`select id, nama, layanan_id, petugas, aktif
      from loket where id = ${loketId} limit 1`);
    const loket = info[0];
    if (!loket) return { ok: false, pesan: "Loket tidak dikenal." };

    await sql`update antrian set status = 'Dilayani'
      where tanggal = current_date and loket_id = ${loketId} and status = 'Dipanggil'`;

    const hasil = await ambil<Antrian>(sql`update antrian set
        status = 'Dipanggil', loket_id = ${loketId}, dipanggil_pada = now(), panggilan = panggilan + 1
      where id = (
        select id from antrian
        where tanggal = current_date and layanan_id = ${loket.layanan_id} and status = 'Menunggu'
        order by nomor asc limit 1 for update skip locked
      )
      returning id, kode, nomor, layanan_id, loket_id, status, tanggal, diambil_pada,
                dipanggil_pada, selesai_pada, panggilan`);

    if (!hasil[0]) {
      return { ok: false, kosong: true, pesan: "Tidak ada antrean menunggu di layanan ini." };
    }

    return { ok: true, antrian: { ...hasil[0], nama_loket: loket.nama } };
  } catch (err) {
    console.error("[panggil]", err instanceof Error ? err.message : err);
    return { ok: false, pesan: "Panggilan gagal diproses." };
  }
}

export async function ulangiPanggilan(antrianId: number): Promise<HasilPanggil> {
  const sql = getSql();
  if (!sql) return { ok: false, pesan: "Database belum terhubung." };
  try {
    const hasil = await ambil<Antrian>(sql`update antrian set
        dipanggil_pada = now(), panggilan = panggilan + 1
      where id = ${antrianId} and tanggal = current_date and status in ('Dipanggil', 'Dilayani')
      returning id, kode, nomor, layanan_id, loket_id, status, tanggal, diambil_pada,
                dipanggil_pada, selesai_pada, panggilan`);
    if (!hasil[0]) return { ok: false, pesan: "Antrean tidak ditemukan atau sudah selesai." };
    const loket = await ambil<{ nama: string }>(sql`select nama from loket where id = ${hasil[0].loket_id} limit 1`);
    return { ok: true, antrian: { ...hasil[0], nama_loket: loket[0]?.nama ?? null } };
  } catch (err) {
    console.error("[ulang]", err instanceof Error ? err.message : err);
    return { ok: false, pesan: "Panggilan ulang gagal." };
  }
}

export async function selesaikan(antrianId: number): Promise<HasilPanggil> {
  const sql = getSql();
  if (!sql) return { ok: false, pesan: "Database belum terhubung." };
  try {
    const hasil = await ambil<Antrian>(sql`update antrian set status = 'Selesai', selesai_pada = now()
      where id = ${antrianId} and tanggal = current_date and status in ('Dipanggil', 'Dilayani')
      returning id, kode, nomor, layanan_id, loket_id, status, tanggal, diambil_pada,
                dipanggil_pada, selesai_pada, panggilan`);
    if (!hasil[0]) return { ok: false, pesan: "Antrean tidak ditemukan atau sudah selesai." };
    return { ok: true, antrian: hasil[0] };
  } catch (err) {
    console.error("[selesai]", err instanceof Error ? err.message : err);
    return { ok: false, pesan: "Gagal menandai selesai." };
  }
}
