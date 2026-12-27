import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Lexend_Giga, Noto_Sans_JP } from "next/font/google";
import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/layouts/footer/footer";
import { SITE } from "@/config/site";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});
const lexendGiga = Lexend_Giga({
  variable: "--font-lexend-giga",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s｜${SITE.name}` },
  description: SITE.description,
  metadataBase: SITE.url ? new URL(SITE.url) : undefined,
  // 題名と説明は、ページごとの title と description がそのまま使われる
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "ja_JP",
    images: [
      {
        url: "/img/ogp.png",
        width: 1200,
        height: 630,
        alt: `${SITE.name}。市議会で決まったことと暮らしの課題を、やさしい言葉で伝える市民の非公式サイト`,
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1a4f86" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body
        className={`${notoSansJP.variable} ${lexendGiga.variable} bg-mirai-surface-light font-sans antialiased`}
      >
        <Header />
        <div className="relative mx-auto max-w-[760px] sm:shadow-lg md:mt-24">
          <main className="min-h-dvh bg-mirai-surface">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
