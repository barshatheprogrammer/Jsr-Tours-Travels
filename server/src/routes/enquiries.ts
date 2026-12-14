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

export const enquiriesRouter = Router();

const enquirySchema = z.object({
  fullName: z.string().min(2, "Full name is required.").max(120),
  mobile: z.string().min(8, "Mobile number is required.").max(25),
  email: z.string().email("Invalid email address.").optional().or(z.literal("")),
  destination: z.string().min(2, "Preferred destination is required.").max(160),
  travelDate: z.string().optional().or(z.literal("")),
  travellersCount: z.coerce.number().int().min(1).max(200).default(2),
  budgetRange: z.string().max(100).optional().or(z.literal("")),
  tripType: z.string().max(100).optional().or(z.literal("")),
  source: z
    .enum([
      "quick_form",
      "contact_form",
      "car_rental",
      "trip_planner",
      "destination_page",
      "services_page",
      "offers_page",
    ])
    .default("quick_form"),
  message: z.string().max(2000).optional().or(z.literal("")),
  consentGiven: z.boolean().refine((v) => v === true, {
    message: "Please consent to enquiry-related communication.",
  }),
  websiteTrap: z.string().optional(),
  turnstileToken: z.string().optional(),
  emailNotificationChannel: z.string().max(40).optional(),
  referenceCode: z
    .string()
    .regex(/^JSR-ENQ-\d{6}-[A-Z0-9]{4,8}$/)
    .optional(),
});

enquiriesRouter.get("/", (req, res) => {
  const session = verifyAdminSession(req.cookies?.jsr_admin_session);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const db = readDb();
  res.json({ enquiries: db.enquiries });
});

enquiriesRouter.post("/", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`enq:${ip}`, 15, 60_000)) {
      res.status(429).json({
        error: "Too many requests. Please wait a minute before trying again.",
      });
      return;
    }

    const body = req.body;
    if (body?.websiteTrap) {
      res.status(400).json({ error: "Invalid submission." });
      return;
    }

    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || "Invalid form data.",
      });
      return;
    }

    const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken);
    if (!turnstileOk) {
      res.status(400).json({ error: "Bot verification failed. Please retry." });
      return;
    }

    const phoneResult = validatePhoneNumber(parsed.data.mobile);
    if (!phoneResult.valid) {
      res.status(400).json({ error: phoneResult.error });
      return;
    }

    if (parsed.data.travelDate && !validateFutureOrTodayDate(parsed.data.travelDate)) {
      res.status(400).json({ error: "Travel date cannot be in the past." });
      return;
    }

    const referenceCode = parsed.data.referenceCode || generateReferenceCode("ENQ");
    const now = new Date().toISOString();

    const record = {
      id: `enq-${Date.now()}`,
      referenceCode,
      fullName: sanitizeText(parsed.data.fullName, 120),
      mobile: phoneResult.normalized,
      email: sanitizeText(parsed.data.email, 160) || undefined,
      destination: sanitizeText(parsed.data.destination, 160),
      travelDate: parsed.data.travelDate || undefined,
      travellersCount: parsed.data.travellersCount,
      budgetRange: sanitizeText(parsed.data.budgetRange, 100) || undefined,
      tripType: sanitizeText(parsed.data.tripType, 100) || undefined,
      source: parsed.data.source,
      message: sanitizeText(parsed.data.message, 2000) || undefined,
      consentGiven: parsed.data.consentGiven,
      status: "New Enquiry" as const,
      createdAt: now,
      updatedAt: now,
    };

    const notifLogs = await dispatchConfiguredNotifications({
      referenceCode,
      customerName: record.fullName,
      customerPhone: record.mobile,
      customerEmail: record.email,
      summary: `${record.destination} (${record.travellersCount} travellers${record.travelDate ? `, ${record.travelDate}` : ""})`,
      statusLabel: record.status,
      skipEmail: parsed.data.emailNotificationChannel === "emailjs",
    });

    mutateDb((db) => {
      db.enquiries.unshift(record);
      db.notifications.unshift(...notifLogs);
    });

    const whatsappMessage = [
      "Hello JSR Tours and Travels!",
      `Enquiry Type: ${record.tripType || "Customised Holiday"}`,
      `Reference: ${referenceCode}`,
      `Name: ${record.fullName}`,
      `Mobile: ${record.mobile}`,
      record.email ? `Email: ${record.email}` : "",
      `Destination: ${record.destination}`,
      record.travelDate ? `Travel Date: ${record.travelDate}` : "",
      record.source === "quick_form" || record.source === "destination_page"
        ? `Travellers: ${record.travellersCount}`
        : "",
      record.budgetRange ? `Budget: ${record.budgetRange}` : "",
      record.message ? `Message: ${record.message}` : "",
      "Thank you!",
    ]
      .filter(Boolean)
      .join("\n");

    res.status(201).json({
      ok: true,
      enquiry: record,
      whatsappUrl: buildWhatsAppUrl(whatsappMessage),
      whatsappMessage,
    });
  } catch {
    res.status(500).json({ error: "Unable to process enquiry right now." });
  }
});
