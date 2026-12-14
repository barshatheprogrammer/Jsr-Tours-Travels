import { Router } from "express";
import { z } from "zod";
import { buildWhatsAppUrl } from "../lib/business-config";
import { mutateDb, readDb } from "../lib/db/store";
import { dispatchConfiguredNotifications } from "../lib/notifications";
import { getClientIp } from "../lib/request";
import {
  checkRateLimit,
  generateReferenceCode,
  sanitizeText,
  validateFutureOrTodayDate,
  validatePhoneNumber,
  verifyAdminSession,
  verifyTurnstileToken,
} from "../lib/security";

export const bookingsRouter = Router();

const bookingSchema = z.object({
  packageId: z.string().optional(),
  packageTitle: z.string().max(180).optional(),
  destination: z.string().min(2, "Destination is required.").max(160),
  travelDate: z.string().min(8, "Travel date is required."),
  returnDate: z.string().optional().or(z.literal("")),
  adults: z.coerce.number().int().min(1).max(100),
  children: z.coerce.number().int().min(0).max(100).default(0),
  fullName: z.string().min(2, "Full name is required.").max(120),
  mobile: z.string().min(8, "Mobile number is required.").max(25),
  email: z.string().email("Valid email address is required.").max(160),
  pickupLocation: z.string().max(180).optional().or(z.literal("")),
  specialRequirements: z.string().max(1500).optional().or(z.literal("")),
  couponCode: z.string().max(40).optional().or(z.literal("")),
  termsAccepted: z.boolean().refine((v) => v === true, "Please accept the Terms and Conditions."),
  communicationConsent: z
    .boolean()
    .refine((v) => v === true, "Please provide enquiry communication consent."),
  websiteTrap: z.string().optional(),
  turnstileToken: z.string().optional(),
  emailNotificationChannel: z.string().max(40).optional(),
  referenceCode: z
    .string()
    .regex(/^JSR-BKG-\d{6}-[A-Z0-9]{4,8}$/)
    .optional(),
});

bookingsRouter.get("/", (req, res) => {
  const session = verifyAdminSession(req.cookies?.jsr_admin_session);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const db = readDb();
  res.json({ bookings: db.bookings });
});

bookingsRouter.post("/", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`bkg:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: "Too many booking attempts. Please wait." });
      return;
    }

    const body = req.body;
    if (body?.websiteTrap) {
      res.status(400).json({ error: "Invalid request." });
      return;
    }

    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || "Invalid booking details.",
      });
      return;
    }

    const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken);
    if (!turnstileOk) {
      res.status(400).json({ error: "Bot verification failed. Please retry." });
      return;
    }

    const phoneCheck = validatePhoneNumber(parsed.data.mobile);
    if (!phoneCheck.valid) {
      res.status(400).json({ error: phoneCheck.error });
      return;
    }

    if (!validateFutureOrTodayDate(parsed.data.travelDate)) {
      res.status(400).json({ error: "Travel date cannot be in the past." });
      return;
    }

    if (parsed.data.returnDate && parsed.data.returnDate < parsed.data.travelDate) {
      res.status(400).json({
        error: "Return date cannot be earlier than travel date.",
      });
      return;
    }

    const db = readDb();
    const matchedPackage = parsed.data.packageId
      ? db.packages.find((p) => p.id === parsed.data.packageId || p.slug === parsed.data.packageId)
      : undefined;

    let estimatedAmountInr: number | null = matchedPackage?.startingPriceInr ?? null;
    let discountAmountInr = 0;
    let appliedCouponCode: string | undefined;

    const rawCoupon = sanitizeText(parsed.data.couponCode, 40).toUpperCase();
    if (rawCoupon) {
      const coupon = db.coupons.find((c) => c.code.toUpperCase() === rawCoupon);
      const now = Date.now();
      if (
        coupon &&
        coupon.isActive &&
        now >= new Date(coupon.validFrom).getTime() &&
        now <= new Date(coupon.validUntil).getTime() &&
        (coupon.usageLimit === null || coupon.timesUsed < coupon.usageLimit)
      ) {
        appliedCouponCode = coupon.code;
        if (estimatedAmountInr && estimatedAmountInr >= coupon.minBookingAmountInr) {
          discountAmountInr =
            coupon.discountType === "percentage"
              ? Math.round((estimatedAmountInr * coupon.discountValue) / 100)
              : Math.round(coupon.discountValue);
          if (coupon.maxDiscountInr) {
            discountAmountInr = Math.min(discountAmountInr, coupon.maxDiscountInr);
          }
        }
      }
    }

    const referenceCode = parsed.data.referenceCode || generateReferenceCode("BKG");
    const nowIso = new Date().toISOString();

    const bookingRecord = {
      id: `bkg-${Date.now()}`,
      referenceCode,
      packageId: matchedPackage?.id || parsed.data.packageId,
      packageTitle: matchedPackage?.title || sanitizeText(parsed.data.packageTitle, 180) || undefined,
      destination: sanitizeText(parsed.data.destination, 160),
      travelDate: parsed.data.travelDate,
      returnDate: parsed.data.returnDate || undefined,
      adults: parsed.data.adults,
      children: parsed.data.children,
      fullName: sanitizeText(parsed.data.fullName, 120),
      mobile: phoneCheck.normalized,
      email: sanitizeText(parsed.data.email, 160),
      pickupLocation: sanitizeText(parsed.data.pickupLocation, 180) || undefined,
      specialRequirements: sanitizeText(parsed.data.specialRequirements, 1500) || undefined,
      couponCode: appliedCouponCode,
      estimatedAmountInr,
      discountAmountInr,
      bookingStage: "enquiry" as const,
      status: "New Enquiry" as const,
      termsAccepted: parsed.data.termsAccepted,
      communicationConsent: parsed.data.communicationConsent,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const notifLogs = await dispatchConfiguredNotifications({
      referenceCode,
      customerName: bookingRecord.fullName,
      customerPhone: bookingRecord.mobile,
      customerEmail: bookingRecord.email,
      summary: `${bookingRecord.packageTitle || bookingRecord.destination} (${bookingRecord.adults}A + ${bookingRecord.children}C, ${bookingRecord.travelDate})`,
      statusLabel: "New Enquiry (Awaiting Quotation)",
      skipEmail: parsed.data.emailNotificationChannel === "emailjs",
    });

    mutateDb((draft) => {
      draft.bookings.unshift(bookingRecord);
      draft.notifications.unshift(...notifLogs);
    });

    const whatsappText = [
      "Hello JSR Tours and Travels!",
      `I submitted a booking enquiry (${referenceCode}).`,
      `Name: ${bookingRecord.fullName}`,
      `Mobile: ${bookingRecord.mobile}`,
      `Destination: ${bookingRecord.destination}`,
      `Package: ${bookingRecord.packageTitle || "Customised Tour"}`,
      `Dates: ${bookingRecord.travelDate}${bookingRecord.returnDate ? ` to ${bookingRecord.returnDate}` : ""}`,
      `Travellers: ${bookingRecord.adults} Adults, ${bookingRecord.children} Children`,
      `Pickup: ${bookingRecord.pickupLocation || "To be decided"}`,
      appliedCouponCode ? `Coupon Requested: ${appliedCouponCode}` : "",
      "Kindly review availability and share a written quotation.",
    ]
      .filter(Boolean)
      .join("\n");

    res.status(201).json({
      ok: true,
      booking: bookingRecord,
      whatsappUrl: buildWhatsAppUrl(whatsappText),
    });
  } catch {
    res.status(500).json({ error: "Unable to create booking enquiry." });
  }
});
