import { ImageResponse } from "next/og";

export const alt = "Mohamed Azarudeen — Strategic Procurement & Supply Chain Professional";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "linear-gradient(135deg,#09090a 0%,#17150f 100%)", color: "#f3ede2", fontFamily: "Georgia, serif" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 8, color: "#cdb07a", textTransform: "uppercase" }}>Strategic Procurement · Abu Dhabi, UAE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, lineHeight: 1 }}>Mohamed Azarudeen</div>
          <div style={{ fontSize: 40, marginTop: 24, color: "#cdb07a", fontStyle: "italic" }}>Building Value Through Strategic Procurement.</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#9b958a" }}>Senior Procurement Specialist · Enova by Veolia</div>
      </div>
    ),
    size,
  );
}
