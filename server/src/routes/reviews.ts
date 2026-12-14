import { Router } from "express";
import { z } from "zod";
import { mutateDb, readDb } from "../lib/db/store";
import { getClientIp } from "../lib/request";
import { checkRateLimit, sanitizeText } from "../lib/security";

export const reviewsRouter = Router();

const reviewSchema = z.object({
  customerName: z.string().min(2, "Name is required.").max(100),
  rating: z.coerce.number().int().min(1).max(5),
  destination: z.string().min(2, "Destination is required.").max(120),
  reviewText: z.string().min(10, "Please share at least 10 characters.").max(1200),
  travelDate: z.string().max(40).optional().or(z.literal("")),
});

reviewsRouter.get("/", (_req, res) => {
  const db = readDb();
  const approved = db.reviews.filter((r) => r.status === "approved");
  res.json({
    reviews: approved,
    googleBusinessConfigured: Boolean(
      process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID
    ),
  });
});

reviewsRouter.post("/", (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`rev:${ip}`, 8, 60_000)) {
      res.status(429).json({ error: "Too many submissions. Please wait." });
      return;
    }

    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || "Invalid review.",
      });
      return;
    }

    const review = {
      id: `rev-${Date.now()}`,
      customerName: sanitizeText(parsed.data.customerName, 100),
      rating: parsed.data.rating,
      destination: sanitizeText(parsed.data.destination, 120),
      reviewText: sanitizeText(parsed.data.reviewText, 1200),
      travelDate: sanitizeText(parsed.data.travelDate, 40) || undefined,
      isVerified: false,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    mutateDb((db) => {
      db.reviews.unshift(review);
    });

    res.json({
      ok: true,
      message: "Thank you! Your review has been submitted for verification and moderation by our team.",
    });
  } catch {
    res.status(500).json({ error: "Unable to submit review." });
  }
});
