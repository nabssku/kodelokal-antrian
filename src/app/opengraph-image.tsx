import { ImageResponse } from "next/og";

export const alt = "Antrian KodeLokal, nomor antrian dengan panggilan suara";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#08131f",
          padding: "64px 76px",
          color: "#eef5fb",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              backgroundColor: "#fbbf4d",
              color: "#08131f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            A
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>
            <span style={{ color: "#56b0ec" }}>kode</span>
            <span style={{ color: "#f5843d" }}>lokal</span>
          </div>
          <div
            style={{
              fontSize: 22,
              color: "#a8c2d8",
              marginLeft: 6,
              paddingLeft: 20,
              borderLeft: "1px solid rgba(148,197,235,0.35)",
            }}
          >
            Antrian
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
          <div
            style={{
              fontSize: 168,
              fontWeight: 700,
              color: "#fbbf4d",
              letterSpacing: -6,
              lineHeight: 1,
            }}
          >
            A-014
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>
              Dipanggil ke Loket 2
            </div>
            <div style={{ fontSize: 24, color: "#a8c2d8", maxWidth: 560 }}>
              Panggilan suara Bahasa Indonesia, layar display realtime, multi loket.
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            color: "#7f9db8",
            borderTop: "1px solid rgba(148,197,235,0.25)",
            paddingTop: 24,
          }}
        >
          <span>antrian.kodelokal.store</span>
          <span style={{ color: "#f5843d" }}>Mitra Digital Anda</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
