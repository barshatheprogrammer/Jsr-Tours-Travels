import { Router } from "express";
import { z } from "zod";
import { mutateDb } from "../lib/db/store";
import { dispatchConfiguredNotifications } from "../lib/notifications";
import { getClientIp } from "../lib/request";
import {
  checkRateLimit,
  generateReferenceCode,
  sanitizeText,
  validatePhoneNumber,
  verifyTurnstileToken,
} from "../lib/security";

export const callbacksRouter = Router();

const callbackSchema = z.object({
  customerName: z.string().min(2, "Name is required.").max(120),
  phone: z.string().min(8, "Phone number is required.").max(25),
  preferredTime: z.string().min(2, "Preferred time is required.").max(100),
  enquiryCategory: z.string().min(2, "Category is required.").max(100),
  message: z.string().max(1000).optional().or(z.literal("")),
  websiteTrap: z.string().optional(),
  turnstileToken: z.string().optional(),
  emailNotificationChannel: z.string().max(40).optional(),
  referenceCode: z
    .string()
    .regex(/^JSR-CBK-\d{6}-[A-Z0-9]{4,8}$/)
    .optional(),
});

callbacksRouter.post("/", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`cbk:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: "Too many callback requests. Please wait." });
      return;
    }

    const body = req.body;
    if (body?.websiteTrap) {
      res.status(400).json({ error: "Invalid request." });
      return;
    }

    const parsed = callbackSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || "Invalid callback request.",
      });
      return;
    }

    const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken);
    if (!turnstileOk) {
      res.status(400).json({ error: "Bot verification failed. Please retry." });
      return;
    }

    const phone = validatePhoneNumber(parsed.data.phone);
    if (!phone.valid) {
      res.status(400).json({ error: phone.error });
      return;
    }

    const referenceCode = parsed.data.referenceCode || generateReferenceCode("CBK");
    const record = {
      id: `cbk-${Date.now()}`,
      referenceCode,
      customerName: sanitizeText(parsed.data.customerName, 120),
      phone: phone.normalized,
      preferredTime: sanitizeText(parsed.data.preferredTime, 100),
      enquiryCategory: sanitizeText(parsed.data.enquiryCategory, 100),
      message: sanitizeText(parsed.data.message, 1000) || undefined,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    const notifs = await dispatchConfiguredNotifications({
      referenceCode,
      customerName: record.customerName,
      customerPhone: record.phone,
      summary: `Callback requested (${record.enquiryCategory}) at ${record.preferredTime}`,
      statusLabel: "Callback Pending",
      skipEmail: parsed.data.emailNotificationChannel === "emailjs",
    });

    mutateDb((db) => {
      db.callbacks.unshift(record);
      db.notifications.unshift(...notifs);
    });

    res.status(201).json({ ok: true, callback: record });
  } catch {
    res.status(500).json({ error: "Unable to save callback request." });
  }
});
