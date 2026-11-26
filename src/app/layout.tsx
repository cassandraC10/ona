import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/fraunces";
import "@fontsource/noto-serif/600.css";
import "./globals.css";
import { Analytics } from "@/components/analytics";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ọ̀nà: funded scholarships for Nigerian & African students",
    template: "%s | Ọ̀nà",
  },
  openGraph: { siteName: "Ọ̀nà", locale: "en_NG", type: "website" },
  twitter: { card: "summary_large_image" },
  verification: { google: "-OIYNh-LguGuMpA55PD9MlNwa6Jja2nMcZj2W_tTfs8" },
  description:
    "Verified, fully funded scholarships open to Nigerian and African students, with real deadlines from official pages.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
