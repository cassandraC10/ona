import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Shared look for social preview images (WhatsApp, X, LinkedIn). */
export const OG_SIZE = { width: 1200, height: 630 };

export async function ogFonts() {
  const dir = join(process.cwd(), "assets");
  const [serifLatin, serifExt, serifViet, sans, sansMed] = await Promise.all([
    readFile(join(dir, "noto-serif-latin-600-normal.woff")),
    readFile(join(dir, "noto-serif-latin-ext-600-normal.woff")),
    readFile(join(dir, "noto-serif-vietnamese-600-normal.woff")),
    readFile(join(dir, "Geist-Regular.ttf")),
    readFile(join(dir, "Geist-Medium.ttf")),
  ]);
  return [
    { name: "Serif", data: serifLatin, weight: 600 as const, style: "normal" as const },
    { name: "Serif", data: serifExt, weight: 600 as const, style: "normal" as const },
    { name: "Serif", data: serifViet, weight: 600 as const, style: "normal" as const },
    { name: "Sans", data: sans, weight: 400 as const, style: "normal" as const },
    { name: "Sans", data: sansMed, weight: 500 as const, style: "normal" as const },
  ];
}

export const OG_COLORS = {
  paper: "#f8f4ec",
  ink: "#16271f",
  green: "#1f4a3a",
  muted: "#5b6b62",
  urgent: "#c0532a",
  chip: "#e6ebdc",
};

export function OgFrame({ eyebrow, title, meta, chips }: { eyebrow: string; title: string; meta: string; chips: string[] }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: OG_COLORS.paper,
        padding: "64px 72px",
        fontFamily: "Sans",
        color: OG_COLORS.ink,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontFamily: "Serif", fontSize: 44, color: OG_COLORS.green }}>Ọ̀nà</div>
        <div style={{ display: "flex", fontSize: 24, color: OG_COLORS.urgent, fontWeight: 500 }}>{eyebrow}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", fontFamily: "Serif", fontSize: title.length > 40 ? 64 : 76, lineHeight: 1.05, letterSpacing: -1.5 }}>
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: OG_COLORS.muted }}>{meta}</div>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {chips.map((c) => (
          <div
            key={c}
            style={{ display: "flex", background: OG_COLORS.chip, color: OG_COLORS.green, borderRadius: 999, padding: "10px 22px", fontSize: 24, fontWeight: 500 }}
          >
            {c}
          </div>
        ))}
      </div>
    </div>
  );
}
