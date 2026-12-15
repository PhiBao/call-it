import { ImageResponse } from "next/og";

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
          justifyContent: "space-between",
          backgroundColor: "#F2EDDF",
          color: "#191712",
          padding: 64,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: "#D9D1BC",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 3, color: "#8A8270" }}>
          <span>CENTAUR BUILDER CHALLENGE</span>
          <span>DAILY MARKET GAME</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4 }}>CALL IT.</div>
            <div
              style={{
                display: "flex",
                borderWidth: 3,
                borderStyle: "solid",
                borderColor: "#B3361F",
                color: "#B3361F",
                padding: "6px 14px",
                fontSize: 26,
                letterSpacing: 4,
                transform: "rotate(-3deg)",
              }}
            >
              PROFIT +3.4%
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 260, height: 26, backgroundColor: "#191712" }} />
            <div style={{ width: 140, height: 26, backgroundColor: "#191712" }} />
            <div style={{ fontSize: 30, color: "#5D5646" }}>read the call. make yours.</div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#8A8270" }}>
          <span>A real trader&apos;s call, name hidden.</span>
          <span>call-it-sigma.vercel.app</span>
        </div>
      </div>
    ),
    size,
  );
}
