import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#1e3a4c",
          color: "#f7f1e6",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4 }}>COMMERCIAL WHARF</div>
        <div style={{ fontSize: 84, marginTop: 16 }}>Harbor & Rye</div>
        <div style={{ fontSize: 32, marginTop: 20 }}>Tables on the book. Pickup at the side door.</div>
      </div>
    ),
    size,
  );
}
