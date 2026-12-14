import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { JsrLogo } from "@/components/brand/jsr-logo";
import { SEED_DESTINATIONS, SEED_PACKAGES } from "@/data/seed-data";
import { BUSINESS_INFO } from "@/lib/business-config";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800 pb-24 md:pb-8 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <JsrLogo lightText />
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Based in Panagarh, Paschim Bardhaman, JSR Tours and Travels crafts personalised
              domestic and international holidays, reliable car rentals, and transparent travel
              support across India and Bhutan.
            </p>
            <div className="space-y-2 text-sm">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex items-center gap-2 text-slate-200 hover:text-amber-400 transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{BUSINESS_INFO.phoneDisplay}</span>
              </a>
              <a
                href={BUSINESS_INFO.emailHref}
                className="flex items-center gap-2 text-slate-200 hover:text-amber-400 transition-colors"
              >
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{BUSINESS_INFO.email}</span>
              </a>
              <p className="flex items-start gap-2 text-slate-400">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{BUSINESS_INFO.address}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={BUSINESS_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Chat
              </a>
              <a
                href={BUSINESS_INFO.googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                Get Directions
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/packages" className="hover:text-white transition-colors">Tour Packages</Link></li>
              <li><Link href="/destinations" className="hover:text-white transition-colors">Popular Destinations</Link></li>
              <li><Link href="/car-rental" className="hover:text-white transition-colors">Car &amp; Taxi Rental</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">Travel Services</Link></li>
              <li><Link href="/trip-planner" className="hover:text-white transition-colors">AI Trip Planner</Link></li>
              <li><Link href="/compare" className="hover:text-white transition-colors">Compare Packages</Link></li>
              <li><Link href="/gallery" className="hover:text-white transition-colors">Travel Gallery</Link></li>
              <li><Link href="/travel-guide" className="hover:text-white transition-colors">Travel Blog &amp; Guide</Link></li>
            </ul>
          </div>

          {/* Popular Destinations & Featured Packages */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Top Destinations</h3>
            <ul className="space-y-2 text-sm">
              {SEED_DESTINATIONS.slice(0, 6).map((d) => (
                <li key={d.slug}>
                  <Link href={`/destinations/${d.slug}`} className="hover:text-white transition-colors">
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="text-white font-semibold text-sm mt-5 mb-2">Featured Packages</h3>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {SEED_PACKAGES.slice(0, 3).map((p) => (
                <li key={p.slug}>
                  <Link href={`/packages/${p.slug}`} className="hover:text-white transition-colors">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Policies */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-3">Support &amp; Policies</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/book-now" className="hover:text-white transition-colors">Book / Enquiry Form</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/offers" className="hover:text-white transition-colors">Offers &amp; Coupons</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/cancellation-policy" className="hover:text-white transition-colors">Cancellation &amp; Refund</Link></li>
              <li><Link href="/cookie-policy" className="hover:text-white transition-colors">Cookie Policy</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-white transition-colors">XML Sitemap</Link></li>
              <li><Link href="/admin" className="text-slate-400 hover:text-amber-400 transition-colors">Admin Portal</Link></li>
            </ul>

            <div className="mt-5 p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold mb-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                Active Trip Assistance
              </div>
              <p className="text-slate-400 leading-relaxed">
                Travellers needing urgent assistance can call {BUSINESS_INFO.phoneDisplay}.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            Copyright © {currentYear} {BUSINESS_INFO.brandName}. All Rights Reserved.
          </p>
          <p>
            {BUSINESS_INFO.tagline} | Serving Panagarh, Durgapur, Paschim Bardhaman &amp; Beyond
          </p>
        </div>
      </div>
    </footer>
  );
}
