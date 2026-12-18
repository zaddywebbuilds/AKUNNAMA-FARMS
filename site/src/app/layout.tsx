import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { RevealProvider } from "@/components/Reveal";
import { OrganizationSchema } from "@/components/Schema";
import { analytics } from "@/config/site";
import { site } from "@/config/site";
import { Analytics } from "@/components/Analytics";
import { socialCard } from "@/lib/social";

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
  // No title, description or image here on purpose. Left out, Next fills each
  // page's og:title and og:description from that page's own title and
  // description, so a shared link to the cattle page no longer previews as the
  // home page. The picture comes from the opengraph-image.jpg sitting in each
  // route folder, which build-social.py writes: a 1200x630 JPEG, because
  // WhatsApp, Facebook and TikTok will not read the WebP the site itself uses.
  ...socialCard("home"),
  robots: { index: true, follow: true },
  // Proves to Google Search Console that the site is ours. Verification only:
  // it measures nothing. Left out entirely when no code has been set.
  ...(analytics.googleVerification
    ? { verification: { google: analytics.googleVerification } }
    : {}),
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
        <Analytics />
      </body>
    </html>
  );
}
