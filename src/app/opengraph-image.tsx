import { ImageResponse } from "next/og";

import { scholarships } from "@/data/scholarships";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "Ọ̀nà: funded scholarships for Nigerian and African students";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <OgFrame
      eyebrow="Checked on official pages"
      title="Your degree abroad, fully funded."
      meta="Scholarships Nigerian and African students can actually apply to"
      chips={[`${scholarships.length} scholarships`, "UK · Europe · Asia · Africa", "Free"]}
    />,
    { ...size, fonts: await ogFonts() },
  );
}
