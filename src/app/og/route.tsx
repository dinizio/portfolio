import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const revalidate = 86400;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Mateo Aleman").slice(0, 100);
  const description = (searchParams.get("description") || "Software Engineering Blog").slice(0, 160);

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
          background: "#000000",
          color: "#F5F5F5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#A3A3A3" }}>Mateo Aleman</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#D4D4D4", lineHeight: 1.4 }}>{description}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#A3A3A3" }}>Software Engineering Blog</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
