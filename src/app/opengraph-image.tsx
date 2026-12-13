import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/data/site";
import { siteHost } from "@/lib/siteUrl";

export const alt = `${site.name}: freelance app developer and data engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f4f1ea";
const NIGHT = "#0f1217";
const INK = "#16130f";
const ORANGE = "#ff6a13";
const AMBER = "#ffb547";

// Satori reads woff (not woff2), so these come from the README's static font files.
const font = (file: string) => readFile(join(process.cwd(), "readme-assets/fonts", file));

// Social preview card: the coin: apps on one side, data on the other, paper on the left, night on the right.
export default async function OGImage() {
  const [archivoBlack, archivoSemi, monoRegular, monoBold] = await Promise.all([
    font("Archivo-Black.woff"),
    font("Archivo-SemiBold.woff"),
    font("JetBrainsMono-Regular.woff"),
    font("JetBrainsMono-Bold.woff"),
  ]);

  const [first, second] = site.name.split(" ");

  const label = {
    display: "flex",
    fontFamily: "JetBrains Mono",
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: 3,
  } as const;

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", background: NIGHT, fontFamily: "Archivo" }}>
        {/* Heads: apps, on paper */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 600,
            height: 630,
            padding: "60px 64px",
            background: PAPER,
          }}
        >
          <div style={{ ...label, color: INK }}>FREELANCE APP DEVELOPER</div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 84,
              lineHeight: 0.95,
              fontWeight: 900,
              letterSpacing: -2,
              color: INK,
              textTransform: "uppercase",
            }}
          >
            <span style={{ display: "flex" }}>{first}</span>
            <span style={{ display: "flex" }}>{second}</span>
          </div>
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                fontWeight: 600,
                color: INK,
                background: ORANGE,
                padding: "10px 18px",
              }}
            >
              Heads: apps. Tails: data.
            </div>
          </div>
        </div>

        {/* Tails: data, at night */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 600,
            height: 630,
            padding: "60px 64px",
          }}
        >
          <div style={{ ...label, color: AMBER }}>+ DATA ENGINEER</div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "JetBrains Mono", fontSize: 30, color: PAPER, lineHeight: 1.5 }}>
            <span style={{ display: "flex" }}>Next.js · Django</span>
            <span style={{ display: "flex" }}>FastAPI · PySpark</span>
          </div>
          <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 24, fontWeight: 700, color: "#ff8a3d" }}>
            {siteHost}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo", data: archivoBlack, weight: 900, style: "normal" },
        { name: "Archivo", data: archivoSemi, weight: 600, style: "normal" },
        { name: "JetBrains Mono", data: monoRegular, weight: 400, style: "normal" },
        { name: "JetBrains Mono", data: monoBold, weight: 700, style: "normal" },
      ],
    }
  );
}
