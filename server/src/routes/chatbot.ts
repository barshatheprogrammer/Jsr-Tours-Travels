import { Router } from "express";
import { BUSINESS_INFO, buildWhatsAppUrl } from "../lib/business-config";
import { readDb } from "../lib/db/store";
import { getClientIp } from "../lib/request";
import { checkRateLimit, sanitizeText } from "../lib/security";

export const chatbotRouter = Router();

chatbotRouter.post("/", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`chat:${ip}`, 30, 60_000)) {
      res.status(429).json({ error: "Too many messages. Please slow down." });
      return;
    }

    const body = (req.body || {}) as { message?: string };
    const message = sanitizeText(body.message, 600);
    if (!message) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const lower = message.toLowerCase();
    const db = readDb();

    const matchedKb = db.chatbotKB.find(
      (entry) =>
        entry.isActive && entry.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    );

    if (matchedKb) {
      res.json({
        reply: matchedKb.answer,
        isAutomated: true,
        handoffWhatsappUrl: buildWhatsAppUrl(
          `Hello JSR Tours and Travels! I was chatting with your automated assistant and have a question: ${message}`
        ),
      });
      return;
    }

    const matchedDest = db.destinations.find((d) => lower.includes(d.name.toLowerCase()));
    if (matchedDest) {
      res.json({
        reply: `${matchedDest.name} (${matchedDest.region}): ${matchedDest.shortDescription} Best time to visit: ${matchedDest.bestTimeToVisit}. Recommended duration: ${matchedDest.recommendedDuration}. Would you like a tailored quote on WhatsApp or via our Quick Enquiry form?`,
        isAutomated: true,
        handoffWhatsappUrl: buildWhatsAppUrl(
          `Hello JSR Tours and Travels! Please share package options and a quote for ${matchedDest.name}.`
        ),
      });
      return;
    }

    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey) {
      try {
        const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${openAiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `You are the 24/7 automated support assistant for JSR Tours and Travels (Panagarh, Darjeeling More, Paschim Bardhaman - 713148, West Bengal; Phone/WhatsApp: ${BUSINESS_INFO.phoneDisplay}; Email: ${BUSINESS_INFO.email}).
STRICT RULES:
- Never invent prices, hotel partnerships, discounts, availability, or booking confirmations.
- State clearly that you are an automated assistant and direct specific quotations or live bookings to WhatsApp (${BUSINESS_INFO.phoneDisplay}) or Callback Request.`,
              },
              { role: "user", content: message },
            ],
          }),
        });
        if (aiRes.ok) {
          const data = (await aiRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const reply = data.choices?.[0]?.message?.content;
          if (reply) {
            res.json({
              reply,
              isAutomated: true,
              handoffWhatsappUrl: buildWhatsAppUrl(
                `Hello JSR Tours and Travels! Question from website chat: ${message}`
              ),
            });
            return;
          }
        }
      } catch {
        // Fallback below
      }
    }

    res.json({
      reply: `Thank you for messaging JSR Tours and Travels (Automated 24/7 Assistant). For accurate quotations, custom itineraries, car rental rates, or live availability, please connect directly with our team on WhatsApp (${BUSINESS_INFO.phoneDisplay}) or submit a Callback Request.`,
      isAutomated: true,
      handoffWhatsappUrl: buildWhatsAppUrl(
        `Hello JSR Tours and Travels! I would like help with: ${message}`
      ),
    });
  } catch {
    res.status(500).json({ error: "Chat assistant error." });
  }
});
