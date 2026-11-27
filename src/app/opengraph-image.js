import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

// Link LinkedIn, WhatsApp, X vb. yerlerde paylaşıldığında çıkan önizleme görseli.
// Build sırasında bir kez üretilir.

export const alt = `${profile.name} — ${profile.role} portfolyosu`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COLORS = {
  bg: "#0d0b12",
  dot: "#b39dff",
  text: "#efeaf7",
  muted: "#a69fb6",
  olive: "#aebd6d",
};

const RING = { centerX: 930, centerY: 315, radius: 205, dots: 96, dotSize: 7 };

/** Hero'daki halkayı andıran nokta çemberi. */
function ringDots() {
  return Array.from({ length: RING.dots }, (_, i) => {
    const angle = (i / RING.dots) * Math.PI * 2;
    const x = RING.centerX + Math.cos(angle) * RING.radius - RING.dotSize / 2;
    const y = RING.centerY + Math.sin(angle) * RING.radius - RING.dotSize / 2;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: RING.dotSize,
          height: RING.dotSize,
          borderRadius: RING.dotSize,
          background: COLORS.dot,
          opacity: 0.55 + 0.45 * Math.abs(Math.sin(angle)),
        }}
      />
    );
  });
}

export default function OpengraphImage() {
  const projectNames = projects.map((project) => project.title).join(" · ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: `radial-gradient(circle at 78% 50%, rgba(155,123,255,0.28), transparent 45%), radial-gradient(circle at 10% 90%, rgba(47,147,132,0.25), transparent 40%), ${COLORS.bg}`,
          color: COLORS.text,
        }}
      >
        {ringDots()}
        <div
          style={{
            position: "absolute",
            left: RING.centerX - 150,
            top: RING.centerY - 95,
            width: 300,
            height: 190,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 150,
            letterSpacing: -6,
            color: COLORS.dot,
          }}
        >
          YT
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 72px",
            width: 680,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", fontSize: 26, color: COLORS.olive, letterSpacing: 4 }}>
            PORTFOLYO
          </div>
          <div style={{ display: "flex", fontSize: 84, marginTop: 18, letterSpacing: -2 }}>{profile.name}</div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 10, color: COLORS.dot }}>{profile.role}</div>
          <div style={{ display: "flex", fontSize: 28, marginTop: 34, color: COLORS.muted, lineHeight: 1.4 }}>
            {profile.headline}
          </div>
          <div style={{ display: "flex", fontSize: 24, marginTop: 30, color: COLORS.text, opacity: 0.8 }}>
            {projectNames}
          </div>
        </div>
      </div>
    ),
    size
  );
}
