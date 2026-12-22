import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { allowIndexing, siteUrl } from "@/lib/site";
import { TrafficRecorder } from "@/components/traffic-recorder";
const description =
  "Alojamentos, eventos, restaurantes e experiências em Inhambane, Moçambique. Descobre o que há e pede a tua reserva.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IBIZA — Descobre. Reserva. Vive.",
    template: "%s | IBIZA",
  },
  description,
  openGraph: { type: "website", siteName: "IBIZA", locale: "pt_MZ", images: ["/images/hero.jpg"] },
  twitter: { card: "summary_large_image" },
  robots: { index: allowIndexing, follow: allowIndexing },
};
const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "IBIZA",
  url: siteUrl,
  logo: `${siteUrl}/brand/ibiza-travel-v2.png`,
  description,
  areaServed: "Inhambane, Moçambique",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-MZ" data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">
          Saltar para o conteúdo
        </a>
        <Header />
        {children}
        <TrafficRecorder />
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
