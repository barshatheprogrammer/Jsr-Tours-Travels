import type { Metadata } from "next";
import Script from "next/script";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AppProvider } from "@/components/providers/app-provider";
import { FloatingSupportWidgets } from "@/components/support/floating-support";
import { BUSINESS_INFO, SEO_KEYWORDS } from "@/lib/business-config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS_INFO.domain),
  title: {
    default: "JSR Tours and Travels | Travel Agency in Panagarh, West Bengal",
    template: "%s | JSR Tours and Travels",
  },
  description:
    "JSR Tours and Travels in Panagarh, Paschim Bardhaman — Personalised Darjeeling, Sikkim, Dooars, Kashmir, Goa & Bhutan tour packages, reliable car rentals, and seamless travel planning.",
  keywords: SEO_KEYWORDS,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BUSINESS_INFO.domain,
    siteName: BUSINESS_INFO.brandName,
    title: "JSR Tours and Travels — Your Journey, Our Responsibility.",
    description:
      "Breathtaking destinations, personalised holiday packages, comfortable transportation, and transparent WhatsApp support from Panagarh, West Bengal.",
    images: [{ url: "/images/hero-darjeeling.jpg", width: 1200, height: 630, alt: "JSR Tours and Travels" }],
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const travelAgencySchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: BUSINESS_INFO.brandName,
    url: BUSINESS_INFO.domain,
    logo: `${BUSINESS_INFO.domain}/images/jsr-logo.jpg`,
    image: `${BUSINESS_INFO.domain}/images/jsr-logo.jpg`,
    telephone: BUSINESS_INFO.phoneDisplay,
    email: BUSINESS_INFO.email,
    slogan: BUSINESS_INFO.tagline,
    priceRange: "Customised Quotation (INR)",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Panagarh, Darjeeling More",
      addressLocality: "Panagarh",
      addressRegion: "West Bengal",
      postalCode: "713148",
      addressCountry: "IN",
    },
    areaServed: ["Panagarh", "Durgapur", "Paschim Bardhaman", "West Bengal", "India"],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-[family-name:var(--font-inter)] antialiased selection:bg-emerald-500/20 selection:text-emerald-900 dark:selection:text-emerald-200">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(travelAgencySchema) }}
        />

        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');`}
            </Script>
          </>
        )}

        <AppProvider>
          <SiteHeader />
          <main className="flex-1 overflow-x-clip">{children}</main>
          <SiteFooter />
          <FloatingSupportWidgets />
        </AppProvider>
      </body>
    </html>
  );
}
