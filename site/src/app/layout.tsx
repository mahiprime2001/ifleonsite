import type { Metadata, Viewport } from "next";
import { Figtree, JetBrains_Mono, Newsreader } from "next/font/google";
import Script from "next/script";
import { Toaster } from "sonner";
import { ChatWidget } from "@/components/ChatWidget";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Interactions } from "@/components/Interactions";
import { WhatsAppButton, WhatsAppProvider } from "@/components/WhatsApp";
import { getBrand } from "@/lib/content";
import { PAGES, SITE_URL } from "@/lib/seo";
import "./globals.css";

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: PAGES["/"].title, template: "%s" },
  description: PAGES["/"].description,
  keywords: [
    "AI consulting Nellore",
    "DevOps services India",
    "cloud services",
    "cybersecurity",
    "digital transformation",
    "AWS",
    "Azure",
    "machine learning",
  ],
  // Share images come from the opengraph-image.tsx files (a card per page, post and project).
  openGraph: { siteName: "IFLEON", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: "IFLEON Blog" }] } },
  referrer: "strict-origin-when-cross-origin",
};

/* The browser-tab icon follows the logo chosen on the dashboard; public/logo.svg is the built-in one. */
export async function generateMetadata(): Promise<Metadata> {
  const { logoUrl: logo } = await getBrand();
  // Phones want a PNG for the home-screen icon, so the built-in one uses public/logo.png there.
  return { ...baseMetadata, icons: { icon: logo ?? "/logo.svg", apple: logo ?? "/logo.png" } };
}

// "only light": the design is light only, so browsers must not darken it themselves (some Android browsers do, leaving dark text on black).
export const viewport: Viewport = { themeColor: "#FAF8F4", colorScheme: "only light" };

const GTM_ID = "GTM-MM5GJ8VG";

/* Headlines: Newsreader (editorial serif). Body: Figtree. Labels and code: JetBrains Mono. */
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { logoUrl, whatsapp } = await getBrand();
  return (
    // suppressHydrationWarning: browser extensions (Grammarly etc.) add attributes to <html>/<body>
    // before React loads. This only ignores those two elements' own attributes, not their children.
    // The inline colours hold before (or without) the stylesheet, so a phone in dark mode never shows dark text on black.
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
      style={{ backgroundColor: "#FAF8F4", color: "#1C1B19", colorScheme: "only light" }}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        {/* Paper grain over everything; never intercepts clicks. */}
        <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[60]" />
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Toaster position="top-center" richColors />
        <Interactions />
        <WhatsAppProvider number={whatsapp}>
          <Header logoUrl={logoUrl} />
          <main id="main">{children}</main>
          <Footer logoUrl={logoUrl} />
          <WhatsAppButton />
        </WhatsAppProvider>
        <ChatWidget />
        <Script src="https://plausible.io/js/script.js" data-domain="ifleon.com" strategy="afterInteractive" />
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      </body>
    </html>
  );
}
