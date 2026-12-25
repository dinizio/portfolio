import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const revalidate = 86400;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Mateo Aleman").slice(0, 100);
  const description = (searchParams.get("description") || "Software Engineering Portfolio").slice(0, 160);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background: "#191B1C",
          color: "#FAFAFA",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#A1A1AA" }}>Mateo Aleman</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#D4D4D8", lineHeight: 1.4 }}>{description}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#A1A1AA" }}>Software Engineering Portfolio</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
