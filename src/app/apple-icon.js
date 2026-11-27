import { ImageResponse } from "next/og";

// iPhone/iPad ana ekrana eklendiğinde görünen ikon.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, #2a1f45, #0d0b12 70%)",
          color: "#efeaf7",
          fontSize: 88,
          letterSpacing: -4,
        }}
      >
        YT
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: 16,
            marginLeft: 4,
            marginTop: 44,
            background: "#aebd6d",
          }}
        />
      </div>
    ),
    size
  );
}
