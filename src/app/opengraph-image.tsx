import { ImageResponse } from "next/og";

export const alt = "xnocode — digital notes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#151515",
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(168,130,255,0.16) 0%, transparent 45%), radial-gradient(circle at 80% 75%, rgba(168,130,255,0.1) 0%, transparent 45%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#a882ff",
            }}
          />
          <span
            style={{
              fontSize: 28,
              color: "#a882ff",
              letterSpacing: 6,
              textTransform: "uppercase",
            }}
          >
            knowledge vault
          </span>
        </div>
        <div
          style={{
            fontSize: 190,
            fontWeight: 700,
            color: "#ffffff",
            marginTop: 24,
            lineHeight: 1,
          }}
        >
          xnocode
        </div>
        <div
          style={{
            fontSize: 30,
            color: "#909098",
            marginTop: 32,
          }}
        >
          Notes, essays, and ideas grown in Obsidian.
        </div>
      </div>
    ),
    size
  );
}
