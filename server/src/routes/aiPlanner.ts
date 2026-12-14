import { Router } from "express";
import { z } from "zod";
import { readDb } from "../lib/db/store";
import { getClientIp } from "../lib/request";
import { checkRateLimit, sanitizeText } from "../lib/security";

export const aiPlannerRouter = Router();

const plannerSchema = z.object({
  destination: z.string().min(2).max(120),
  startingLocation: z.string().min(2).max(120),
  startDate: z.string().optional().or(z.literal("")),
  endDate: z.string().optional().or(z.literal("")),
  days: z.coerce.number().int().min(1).max(21).default(4),
  travellers: z.coerce.number().int().min(1).max(100).default(2),
  budget: z.string().max(80).default("Flexible / Quote"),
  interests: z.array(z.string()).default(["Sightseeing", "Nature"]),
  hotelPreference: z.string().max(80).default("Deluxe"),
  transportPreference: z.string().max(80).default("Private Cab"),
});

aiPlannerRouter.post("/", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`ai:${ip}`, 12, 60_000)) {
      res.status(429).json({ error: "Rate limit reached. Please wait a moment." });
      return;
    }

    const parsed = plannerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please complete your trip preferences." });
      return;
    }

    const input = parsed.data;
    const db = readDb();
    const matchedDest = db.destinations.find(
      (d) =>
        d.name.toLowerCase().includes(input.destination.toLowerCase()) ||
        d.slug.toLowerCase().includes(input.destination.toLowerCase())
    );
    const matchedPkg = db.packages.find(
      (p) =>
        p.destinationLocation.toLowerCase().includes(input.destination.toLowerCase()) ||
        p.title.toLowerCase().includes(input.destination.toLowerCase())
    );

    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey) {
      try {
        const prompt = `Create a concise, practical ${input.days}-day travel itinerary suggestion for ${input.travellers} travellers from ${input.startingLocation} to ${input.destination}.
Hotel preference: ${input.hotelPreference}. Transport: ${input.transportPreference}. Interests: ${input.interests.join(", ")}.
IMPORTANT: Do NOT invent exact prices, hotel partnerships, or availability guarantees. State pricing as "Request a written quotation from JSR Tours and Travels".
Return strict JSON with keys: title, summary, recommendedDuration, budgetNote, days (array of {dayNumber, title, activities}), travelTips (array of strings).`;

        const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${openAiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You are JSR Travel Assistant for JSR Tours and Travels (Panagarh, West Bengal). Provide honest, practical suggested itineraries requiring business confirmation.",
              },
              { role: "user", content: prompt },
            ],
          }),
        });
        if (aiRes.ok) {
          const json = (await aiRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const rawContent = json.choices?.[0]?.message?.content;
          if (rawContent) {
            const aiPlan = JSON.parse(rawContent);
            res.json({
              ok: true,
              mode: "ai_live",
              disclaimer:
                "AI-generated travel suggestion for planning inspiration only. Final itinerary, availability, and pricing require confirmation from JSR Tours and Travels.",
              plan: aiPlan,
            });
            return;
          }
        }
      } catch {
        // Fall back safely to structured planner below
      }
    }

    const attractions = matchedDest?.popularAttractions || [
      `${sanitizeText(input.destination, 80)} Core Sightseeing`,
      "Local Heritage & Scenic Viewpoints",
      "Leisure & Cultural Exploration",
    ];

    const daysPlan = Array.from({ length: input.days }, (_, idx) => {
      const dayNumber = idx + 1;
      if (dayNumber === 1) {
        return {
          dayNumber,
          title: `Departure from ${input.startingLocation} & Arrival at ${input.destination}`,
          activities: [
            `Begin journey from ${input.startingLocation} via ${input.transportPreference}`,
            `Check in to ${input.hotelPreference} accommodation and relax`,
            "Evening local orientation walk",
          ],
        };
      }
      if (dayNumber === input.days) {
        return {
          dayNumber,
          title: `Morning Leisure & Return to ${input.startingLocation}`,
          activities: [
            "Breakfast and check-out formalities",
            "Optional souvenir shopping en route",
            `Return transfer toward ${input.startingLocation}`,
          ],
        };
      }
      const spot = attractions[(dayNumber - 2) % attractions.length];
      return {
        dayNumber,
        title: `${spot} & ${input.interests[0] || "Local"} Exploration`,
        activities: [
          `Guided sightseeing covering ${spot}`,
          `Tailored focus on ${input.interests.join(" & ")}`,
          "Comfortable evening at leisure",
        ],
      };
    });

    res.json({
      ok: true,
      mode: "structured_template",
      disclaimer:
        "Suggested itinerary draft generated from JSR destination templates. Final routing, hotel confirmation, and exact pricing require a written quotation from JSR Tours and Travels.",
      plan: {
        title: `${input.days}-Day Suggested ${matchedDest?.name || input.destination} Plan`,
        summary: `Customised ${input.days}-day suggestion starting from ${input.startingLocation} for ${input.travellers} traveller(s), tailored for ${input.interests.join(", ")} with ${input.hotelPreference} stay and ${input.transportPreference}.`,
        recommendedDuration:
          matchedDest?.recommendedDuration || `${Math.max(1, input.days - 1)} Nights / ${input.days} Days`,
        budgetNote:
          input.budget && input.budget !== "Flexible / Quote"
            ? `Target preference noted (${input.budget}) — final quotation depends on seasonal hotel & transport rates.`
            : "Request a personalised quotation from JSR Tours and Travels for exact pricing.",
        days: daysPlan,
        travelTips: matchedDest?.packingTips || [
          "Carry original government photo ID for all travellers.",
          "Share your exact travel dates early for better stay & transport options.",
        ],
        matchingPackageSlug: matchedPkg?.slug || null,
      },
    });
  } catch {
    res.status(500).json({ error: "Unable to generate itinerary suggestion." });
  }
});
