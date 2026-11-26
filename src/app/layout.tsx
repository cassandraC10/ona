import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/fraunces";
import "@fontsource/noto-serif/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ọ̀nà: funded scholarships for Nigerian & African students",
  description:
    "Verified, fully funded scholarships open to Nigerian and African students, with real deadlines from official pages.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
