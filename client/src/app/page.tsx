import React from "react";
import { AboutSection } from "@/components/sections/about-section";
import { AiTripPlanner } from "@/components/sections/ai-trip-planner";
import { BlogSection } from "@/components/sections/blog-section";
import { CarRentalSection } from "@/components/sections/car-rental-section";
import { ContactSection } from "@/components/sections/contact-section";
import { DestinationsSection } from "@/components/sections/destinations-section";
import { FaqSection } from "@/components/sections/faq-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { HeroSection } from "@/components/sections/hero-section";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import { OffersSection } from "@/components/sections/offers-section";
import { PackagesSection } from "@/components/sections/packages-section";
import { QuickEnquiryForm } from "@/components/sections/quick-enquiry-form";
import { ServicesSection } from "@/components/sections/services-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { TravelUtilitiesSection } from "@/components/sections/travel-utilities-section";
import {
  TrustHighlightsStrip,
  WhyChooseSection,
} from "@/components/sections/trust-highlights";
import type { CouponRecord } from "@/types/travel";

export const dynamic = "force-dynamic";

async function getActiveCoupons(): Promise<CouponRecord[]> {
  try {
    const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:5000";
    const res = await fetch(`${backendUrl}/api/coupons`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { coupons?: CouponRecord[] };
    return data.coupons || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const activeCoupons = await getActiveCoupons();

  // Exact Section 38 Conversion-Focused Homepage Sequence:
  return (
    <>
      {/* 3. Cinematic Hero Section */}
      <HeroSection />

      {/* 4. Quick Travel Enquiry Form */}
      <QuickEnquiryForm />

      {/* 5. Trust and Service Highlights */}
      <TrustHighlightsStrip />

      {/* 6. Popular Destinations */}
      <DestinationsSection />

      {/* 7. Six Featured Tour Packages */}
      <PackagesSection featuredOnly />

      {/* 8. Special Offers and Discounts */}
      <OffersSection activeCoupons={activeCoupons} />

      {/* 9. AI Personalised Trip Planner */}
      <AiTripPlanner />

      {/* 10. Our Travel Services */}
      <ServicesSection limit={8} />

      {/* 11. Car Rental and Transportation */}
      <CarRentalSection showFullForm />

      {/* 12. Why Choose Us */}
      <WhyChooseSection />

      {/* 13. About JSR Tours and Travels */}
      <AboutSection compact />

      {/* 14. Travel Gallery */}
      <GallerySection limit={6} />

      {/* 15. Genuine Customer Testimonials */}
      <TestimonialsSection />

      {/* 16. Travel Utilities and Destination Guides */}
      <TravelUtilitiesSection />

      {/* 17. Frequently Asked Questions */}
      <FaqSection />

      {/* 18. Travel Blog */}
      <BlogSection />

      {/* 19. Newsletter Subscription */}
      <NewsletterSection />

      {/* 20. Contact Information and Google Maps */}
      <ContactSection />
    </>
  );
}
