import { PanelPetugas } from "@/components/panel-petugas";
import { getLoket, getState } from "@/lib/data";
import { tanggalPanjang } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HalamanPanel() {
  const [loket, state] = await Promise.all([getLoket(), getState()]);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label">Panel petugas</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Panggilan antrean</h1>
          <p className="mt-1 text-sm text-ink-2">{tanggalPanjang(new Date())}</p>
        </div>
        <p className="num text-xs text-ink-3">{state.totalMenunggu} nomor menunggu</p>
      </div>

      <div className="mt-6">
        <PanelPetugas loket={loket} awal={state} />
      </div>
    </div>
  );
}
