import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { env } from "@/lib/env";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  display: "swap",
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: "(Telif)-Tanıtım-Olsun-Sitesi",
    template: "%s · (Telif)-Tanıtım-Olsun-Sitesi",
  },
  description:
    "(Telif)-Tanıtım-Olsun-Sitesi — Kuruçeşme'de sıcak, sinematik bir akşam. Masanızı ayırtın.",
  applicationName: "(Telif)-Tanıtım-Olsun-Sitesi",
  formatDetection: { telephone: true },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // `lang`/`dir` default to Turkish and are corrected per request by the
  // (site) layout (which sets them on <html> via a script from the cookie).
  return (
    <html lang="tr" dir="ltr" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
