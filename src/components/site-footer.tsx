import Link from "next/link";

import { getVerifiedAt } from "@/lib/scholarships";
import { formatDate } from "@/lib/status";

export async function SiteFooter() {
  const verifiedAt = await getVerifiedAt();
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-baseline gap-2">
          <span className="font-wordmark text-lg font-semibold text-primary">Ọ̀nà</span>
          <span>A KAS project</span>
        </div>
        <p className="max-w-lg sm:text-right">
          Details come from each provider&apos;s official page and were checked on {formatDate(verifiedAt)}.
          Deadlines change, so always confirm on the official page before you apply.{" "}
          <Link href="/privacy" className="text-foreground underline-offset-4 hover:underline">
            Privacy
          </Link>
          {" · "}
          <a href="#" className="text-foreground underline-offset-4 hover:underline">
            Back to top
          </a>
        </p>
      </div>
    </footer>
  );
}
