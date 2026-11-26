import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Explorer } from "@/components/explorer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Explorer />
      </main>
      <SiteFooter />
    </>
  );
}
