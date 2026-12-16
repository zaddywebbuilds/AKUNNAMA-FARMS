import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { RevealProvider } from "@/components/Reveal";
import { OrganizationSchema } from "@/components/Schema";
import { site } from "@/config/site";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Akunnama Farms | Cattle, Goats & Pigs in Abia State",
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: "Akunnama Farms | Cattle, Goats & Pigs in Abia State",
    description: site.description,
    url: site.url,
    images: [
      {
        url: "/assets/brand/flyer-900.webp",
        width: 900,
        height: 900,
        alt: "Akunnama Farms — quality livestock, greater value",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Akunnama Farms | Cattle, Goats & Pigs in Abia State",
    description: site.description,
    images: ["/assets/brand/flyer-900.webp"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/assets/brand/logo-180.png", type: "image/png" }],
    apple: "/assets/brand/logo-180.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-NG"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Enables scroll-reveal only when JavaScript is available, before
            first paint, so nothing is hidden if a script fails to load. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.reveal="on"`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-ivory">
        <OrganizationSchema />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
        <RevealProvider />
      </body>
    </html>
  );
}
