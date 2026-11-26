import { ImageResponse } from "next/og";

import { notFound } from "next/navigation";

import { getScholarship, getScholarships } from "@/lib/scholarships";
import { formatDate } from "@/lib/status";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "Scholarship details on Ọ̀nà";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getScholarships()).map((s) => ({ id: s.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getScholarship(id);
  if (!s) notFound();
  const deadline =
    s.deadlineKind === "closed"
      ? "Next round: see details"
      : s.deadline
        ? `${s.deadlineKind === "expected" ? "Expected deadline" : s.deadlineKind === "varies" ? "From" : "Deadline"} ${formatDate(s.deadline)}`
        : "Deadline varies by course";

  return new ImageResponse(
    <OgFrame
      eyebrow={deadline}
      title={s.name}
      meta={`${s.provider} · ${s.destination}`}
      chips={[`${s.funding} funding`, ...s.levels]}
    />,
    { ...size, fonts: await ogFonts() },
  );
}
