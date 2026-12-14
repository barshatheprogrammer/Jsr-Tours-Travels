import crypto from "crypto";
import { Router } from "express";
import { z } from "zod";
import { mutateDb } from "../lib/db/store";
import { getClientIp } from "../lib/request";
import {
  checkRateLimit,
  sanitizeText,
  validatePhoneNumber,
  verifyTurnstileToken,
} from "../lib/security";

export const newsletterRouter = Router();

const subscribeSchema = z.object({
  name: z.string().min(2, "Name is required.").max(120),
  email: z.string().email("Enter a valid email address.").max(160),
  mobile: z.string().max(25).optional().or(z.literal("")),
  marketingConsent: z.boolean().refine((v) => v === true, "Marketing consent is required."),
  websiteTrap: z.string().optional(),
  turnstileToken: z.string().optional(),
  emailNotificationChannel: z.string().max(40).optional(),
});

newsletterRouter.post("/", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`news:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: "Too many requests." });
      return;
    }

    if (req.body?.websiteTrap) {
      res.status(400).json({ error: "Invalid request." });
      return;
    }

    const parsed = subscribeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || "Invalid subscription input.",
      });
      return;
    }

    const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken);
    if (!turnstileOk) {
      res.status(400).json({ error: "Bot verification failed. Please retry." });
      return;
    }

    let normalizedMobile: string | undefined;
    if (parsed.data.mobile) {
      const check = validatePhoneNumber(parsed.data.mobile);
      if (!check.valid) {
        res.status(400).json({ error: check.error });
        return;
      }
      normalizedMobile = check.normalized;
    }

    const emailLower = parsed.data.email.trim().toLowerCase();
    const result = mutateDb((db) => {
      const existing = db.subscribers.find((s) => s.email === emailLower);
      if (existing) {
        existing.name = sanitizeText(parsed.data.name, 120);
        existing.mobile = normalizedMobile;
        existing.marketingConsent = true;
        existing.isSubscribed = true;
        return existing;
      }
      const created = {
        id: `sub-${Date.now()}`,
        name: sanitizeText(parsed.data.name, 120),
        email: emailLower,
        mobile: normalizedMobile,
        marketingConsent: true,
        isSubscribed: true,
        unsubscribeToken: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      db.subscribers.unshift(created);
      return created;
    });

    res.json({
      ok: true,
      message: "Subscribed! You will receive curated travel updates from JSR Tours and Travels.",
      unsubscribeToken: result.unsubscribeToken,
    });
  } catch {
    res.status(500).json({ error: "Subscription failed." });
  }
});

newsletterRouter.get("/", (req, res) => {
  const token = typeof req.query.unsubscribe === "string" ? req.query.unsubscribe : null;
  if (!token) {
    res.status(400).json({ error: "Missing unsubscribe token." });
    return;
  }
  const found = mutateDb((db) => {
    const sub = db.subscribers.find((s) => s.unsubscribeToken === token);
    if (!sub) return false;
    sub.isSubscribed = false;
    return true;
  });
  if (!found) {
    res.status(404).json({ error: "Invalid unsubscribe token." });
    return;
  }
  res.json({ ok: true, message: "You have been unsubscribed from newsletter emails." });
});
