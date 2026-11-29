import { ImageResponse } from "next/og";

export const runtime = "edge";

export function GET(req: Request) {
  const title = (new URL(req.url).searchParams.get("title") ?? "Abdullah Naveed").slice(0, 90);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg,#353434 55%,#cc991d 130%)", color: "white" }}>
        <div style={{ fontSize: 30, opacity: 0.8 }}>Abdullah Naveed</div>
        <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1, display: "flex" }}>{title}</div>
        <div style={{ fontSize: 28, opacity: 0.8 }}>Brand Strategy & AI Marketing</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
