import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppProviders } from "@/components/providers/AppProviders";
import { SHARE_IMAGE } from "@/lib/share-image";
import "./globals.css";
import "@/components/ciudad/ciudad.css";

// Fonts are self-hosted (Google Fonts files, SIL Open Font License, in src/fonts) so a dev
// server or build never falls back to Times when fonts.googleapis.com can't be reached.
const display = localFont({
  src: "../fonts/BigShoulders-Variable.woff2",
  weight: "100 900",
  variable: "--font-big-shoulders",
  display: "swap",
});
const heritage = localFont({
  src: "../fonts/Cinzel-Bold.woff2",
  weight: "700",
  variable: "--font-cinzel",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const wordmark = localFont({
  src: "../fonts/Rokkitt-Black.woff2",
  weight: "900",
  variable: "--font-rokkitt",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const ponce = localFont({
  src: "../fonts/BrushScriptOpti-Regular.otf",
  variable: "--font-brush-script",
  display: "swap",
});
const sans = localFont({
  src: [
    { path: "../fonts/Barlow-Regular.woff2", weight: "400" },
    { path: "../fonts/Barlow-Medium.woff2", weight: "500" },
    { path: "../fonts/Barlow-SemiBold.woff2", weight: "600" },
    { path: "../fonts/Barlow-Bold.woff2", weight: "700" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonesponcebsn.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Leones de Ponce | Baloncesto Superior Nacional", template: "%s | Leones de Ponce" },
  description:
    "Sitio oficial de los Leones de Ponce del BSN. Noticias, roster, calendario, boletos y la tienda oficial de la franquicia con 14 campeonatos.",
  openGraph: {
    type: "website",
    locale: "es_PR",
    siteName: "Leones de Ponce",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", site: "@leonesponcebsn" },
  icons: { icon: "/brand/logo-mascot.png" },
};

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${display.variable} ${heritage.variable} ${wordmark.variable} ${ponce.variable} ${sans.variable}`}
    >
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
