import type { Metadata, Viewport } from "next";
import { Syne, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { Shell } from "@/components/providers/Shell";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { PageLoader } from "@/components/ui/PageLoader";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { BRAND, COLOR } from "@/lib/brand";

/* ─── Typography ──────────────────────────────────────────────
   Syne          → display (variable 400→800)
   DM Sans       → body (variable)
   JetBrains Mono → numerics / data only
   ───────────────────────────────────────────────────────────── */

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
  preload: true,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/* ─── Metadata ────────────────────────────────────────────── */

export const metadata: Metadata = {
  metadataBase: new URL("https://thalatha.app"),
  title: {
    default: `${BRAND.name} — Three taps. One home. Effortless.`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Thalatha is Kuwait's premium home-services app. Vetted craftspeople, transparent pricing, on-demand — in three taps.",
  applicationName: BRAND.name,
  authors: [{ name: BRAND.name, url: "https://thalatha.app" }],
  keywords: [
    "Thalatha",
    "Kuwait home services",
    "premium home services",
    "AC repair Kuwait",
    "cleaning Kuwait",
    "ثلاثة",
  ],
  openGraph: {
    type: "website",
    title: `${BRAND.name} — Three taps. One home. Effortless.`,
    description:
      "Kuwait's premium home-services app. Vetted craftspeople, transparent pricing, on-demand.",
    url: "https://thalatha.app",
    siteName: BRAND.name,
    locale: "en_KW",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — Three taps. One home. Effortless.`,
    description:
      "Kuwait's premium home-services app. Vetted craftspeople, transparent pricing, on-demand.",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: COLOR.void,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

/* ─── Root ────────────────────────────────────────────────── */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${dmSans.variable} ${jetbrains.variable}`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@600,700,800,900&display=swap"
        />
      </head>
      <body>
        <SmoothScrollProvider>
          <Shell>{children}</Shell>
          <ScrollProgress />
          <CustomCursor />
          <PageLoader />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
