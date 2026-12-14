"use client";

import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { BUSINESS_INFO, buildWhatsAppUrl } from "@/lib/business-config";
import type { TourPackage } from "@/types/travel";

async function loadLogoDataUrl(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("/images/jsr-logo.jpg");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadPackageBrochurePdf(pkg: TourPackage): Promise<void> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const logoDataUrl = await loadLogoDataUrl();

  // Header Banner
  doc.setFillColor(15, 23, 42); // Midnight Navy #0F172A
  doc.rect(0, 0, pageWidth, 42, "F");

  doc.setFillColor(245, 158, 11); // Sunset Gold accent bar
  doc.rect(0, 42, pageWidth, 2, "F");

  if (logoDataUrl) {
    doc.addImage(logoDataUrl, "JPEG", pageWidth - margin - 26, 8, 26, 26);
  }

  doc.setTextColor(248, 250, 252);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(BUSINESS_INFO.brandName.toUpperCase(), margin, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(BUSINESS_INFO.tagline, margin, 24);
  doc.text(`${BUSINESS_INFO.phoneDisplay}  |  ${BUSINESS_INFO.email}  |  ${BUSINESS_INFO.domain}`, margin, 32);

  let y = 55;

  // Package Title
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  const titleLines = doc.splitTextToSize(pkg.title, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 3;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(5, 150, 105); // Emerald Green
  doc.text(`${pkg.durationLabel}  •  ${pkg.destinationLocation}`, margin, y);
  y += 8;

  // Key Info Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 28, 3, 3, "FD");
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9.5);
  const pricingText = pkg.startingPriceInr
    ? `INR ${pkg.startingPriceInr.toLocaleString("en-IN")} (${pkg.priceDisplayNote})`
    : pkg.priceDisplayNote;
  doc.text(`Hotel Category: ${pkg.hotelCategory}`, margin + 4, y + 7);
  doc.text(`Meal Plan: ${pkg.mealPlan}`, margin + 4, y + 13);
  doc.text(`Transport: ${pkg.transportationDetails.slice(0, 72)}`, margin + 4, y + 19);
  doc.text(`Pricing: ${pricingText.slice(0, 78)}`, margin + 4, y + 25);
  y += 35;

  // Overview
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("Tour Overview", margin, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const overviewLines = doc.splitTextToSize(pkg.overview, contentWidth);
  doc.text(overviewLines, margin, y);
  y += overviewLines.length * 4.8 + 6;

  // Day-by-Day Itinerary
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("Suggested Day-by-Day Itinerary", margin, y);
  y += 6;

  for (const day of pkg.itinerary) {
    if (y > 255) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(5, 150, 105);
    doc.text(`Day ${day.dayNumber}: ${day.title}`, margin, y);
    y += 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    const dayLines = doc.splitTextToSize(day.description, contentWidth);
    doc.text(dayLines, margin, y);
    y += dayLines.length * 4.5 + 4;
  }

  // Inclusions & Exclusions
  if (y > 225) {
    doc.addPage();
    y = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Inclusions", margin, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  for (const inc of pkg.inclusions) {
    const lines = doc.splitTextToSize(`• ${inc}`, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 4.4;
  }
  y += 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Exclusions", margin, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  for (const exc of pkg.exclusions) {
    const lines = doc.splitTextToSize(`• ${exc}`, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 4.4;
  }
  y += 8;

  // Footer with WhatsApp QR Code & Booking Terms
  if (y > 230) {
    doc.addPage();
    y = 20;
  }
  const waMsg = `Hello JSR Tours and Travels! I downloaded the brochure for "${pkg.title}" (${pkg.durationLabel}) and would like a customised quotation.`;
  const waUrl = buildWhatsAppUrl(waMsg);
  const qrDataUrl = await QRCode.toDataURL(waUrl, { width: 180, margin: 1 });

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, contentWidth, 42, 3, 3, "F");
  doc.addImage(qrDataUrl, "PNG", pageWidth - margin - 38, y + 3, 34, 34);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Ready to Customise This Journey?", margin + 5, y + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  doc.text(`Scan the QR code to chat directly on WhatsApp (${BUSINESS_INFO.phoneDisplay})`, margin + 5, y + 16);
  doc.text(`Office: ${BUSINESS_INFO.address}`, margin + 5, y + 22);
  const termsLines = doc.splitTextToSize(
    `Terms: ${pkg.cancellationPolicy}`,
    contentWidth - 46
  );
  doc.text(termsLines, margin + 5, y + 29);

  doc.save(`${pkg.slug}-jsr-brochure.pdf`);
}

export async function downloadEnquirySummaryPdf(summary: {
  referenceCode: string;
  fullName: string;
  mobile: string;
  email?: string;
  destination: string;
  packageTitle?: string;
  travelDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  pickupLocation?: string;
  couponCode?: string;
  status: string;
}): Promise<void> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const margin = 18;
  const logoDataUrl = await loadLogoDataUrl();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, "F");
  if (logoDataUrl) {
    doc.addImage(logoDataUrl, "JPEG", 210 - margin - 24, 6, 24, 24);
  }
  doc.setTextColor(248, 250, 252);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(BUSINESS_INFO.brandName, margin, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Booking Enquiry Summary (Subject to Quotation & Availability Confirmation)", margin, 24);

  let y = 50;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Reference ID: ${summary.referenceCode}`, margin, y);
  y += 10;

  const rows: Array<[string, string]> = [
    ["Status", summary.status],
    ["Customer Name", summary.fullName],
    ["Mobile", summary.mobile],
    ["Email", summary.email || "Not provided"],
    ["Destination", summary.destination],
    ["Selected Package", summary.packageTitle || "Customised Holiday"],
    ["Travel Date", summary.travelDate],
    ["Return Date", summary.returnDate || "Flexible / To be confirmed"],
    ["Travellers", `${summary.adults} Adults, ${summary.children} Children`],
    ["Pickup Location", summary.pickupLocation || "To be confirmed"],
    ["Applied Coupon", summary.couponCode || "None"],
  ];

  doc.setFontSize(10.5);
  for (const [label, value] of rows) {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(value, margin + 48, y);
    y += 8;
  }

  y += 8;
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Note: An enquiry is not a confirmed booking. JSR Tours and Travels (${BUSINESS_INFO.phoneDisplay}) will share a written quotation shortly.`,
    margin,
    y,
    { maxWidth: 174 }
  );

  doc.save(`${summary.referenceCode}-summary.pdf`);
}
