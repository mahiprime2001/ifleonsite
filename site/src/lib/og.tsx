import { ImageResponse } from "next/og";

/* Share cards (Open Graph / LinkedIn / WhatsApp previews): 1200×630, in the site's paper and green. */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

export function ogCard({ eyebrow, title, footer }: { eyebrow: string; title: string; footer?: string }) {
  // Long titles step down a size so they still fit in three lines.
  const size = title.length > 70 ? 54 : title.length > 40 ? 64 : 78;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #FAF8F4 0%, #EEF5F0 100%)",
          color: "#1B1A17",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "#17583B", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, border: "4px solid #EEF5F0", marginRight: -8 }} />
              <div style={{ width: 22, height: 22, borderRadius: 11, border: "4px solid #A7D3B8" }} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>ifleon</div>
          </div>
          <div style={{ fontSize: 22, fontFamily: "monospace", color: "#17583B", letterSpacing: 3, textTransform: "uppercase" }}>{eyebrow}</div>
        </div>

        <div style={{ display: "flex", fontSize: size, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1000 }}>{title}</div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "2px solid #D9D3C7", paddingTop: 26 }}>
          <div style={{ fontSize: 26, color: "#57534B", fontFamily: "sans-serif" }}>{footer ?? "AI · DevOps · Cloud · Security"}</div>
          <div style={{ fontSize: 26, color: "#17583B", fontFamily: "sans-serif", fontWeight: 600 }}>ifleon.com</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
