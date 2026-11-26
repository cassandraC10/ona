import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Explorer } from "@/components/explorer";
import { authEnabled } from "@/lib/auth";
import { getScholarships, getVerifiedAt } from "@/lib/scholarships";

export default async function Home() {
  const [scholarships, verifiedAt] = await Promise.all([getScholarships(), getVerifiedAt()]);
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Explorer scholarships={scholarships} verifiedAt={verifiedAt} saveEnabled={authEnabled()} />
      </main>
      <SiteFooter />
    </>
  );
}
