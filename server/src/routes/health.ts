import { Router } from "express";
import { isSupabaseConfigured } from "../lib/db/supabase";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    integrations: {
      supabase: isSupabaseConfigured(),
      weather: Boolean(process.env.OPENWEATHER_API_KEY),
      currency: Boolean(process.env.EXCHANGE_RATE_API_KEY),
      mapsRouting: Boolean(
        process.env.GOOGLE_MAPS_SERVER_API_KEY || process.env.OPENROUTESERVICE_API_KEY
      ),
      aiAssistant: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
      whatsappBusinessApi: Boolean(
        process.env.WHATSAPP_BUSINESS_PHONE_NUMBER_ID && process.env.WHATSAPP_BUSINESS_ACCESS_TOKEN
      ),
      emailResend: Boolean(process.env.RESEND_API_KEY),
      smsMsg91: Boolean(process.env.MSG91_AUTH_KEY),
      razorpay:
        process.env.ENABLE_ONLINE_PAYMENTS === "true" &&
        Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    },
  });
});
