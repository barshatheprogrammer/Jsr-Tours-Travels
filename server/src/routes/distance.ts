import { Router } from "express";
import { sanitizeText } from "../lib/security";

export const distanceRouter = Router();

distanceRouter.post("/", async (req, res) => {
  try {
    const body = (req.body || {}) as { origin?: string; destination?: string };
    const origin = sanitizeText(body.origin, 140) || "Panagarh, West Bengal";
    const destination = sanitizeText(body.destination, 140);

    if (!destination) {
      res.status(400).json({ error: "Please enter a destination." });
      return;
    }

    const googleKey = process.env.GOOGLE_MAPS_SERVER_API_KEY;
    if (googleKey) {
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
        origin
      )}&destinations=${encodeURIComponent(destination)}&mode=driving&key=${googleKey}`;
      const extRes = await fetch(url);
      if (extRes.ok) {
        const data = (await extRes.json()) as {
          rows?: Array<{
            elements?: Array<{
              status: string;
              distance?: { text: string; value: number };
              duration?: { text: string; value: number };
            }>;
          }>;
        };
        const el = data.rows?.[0]?.elements?.[0];
        if (el?.status === "OK" && el.distance && el.duration) {
          res.json({
            configured: true,
            origin,
            destination,
            distanceText: el.distance.text,
            durationText: el.duration.text,
            suggestedRoute: `Driving route from ${origin} to ${destination}`,
            mapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
              origin
            )}&destination=${encodeURIComponent(destination)}`,
            transportOptions: [
              "Private Sedan / SUV",
              "Tempo Traveller (Groups)",
              "Rail / Flight + Cab Transfer",
            ],
          });
          return;
        }
      }
    }

    res.json({
      configured: false,
      origin,
      destination,
      message:
        "Live road routing API (GOOGLE_MAPS_SERVER_API_KEY) is not configured yet. Use Google Maps Directions below for exact live road distance and travel time.",
      mapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
        origin
      )}&destination=${encodeURIComponent(destination)}`,
      transportOptions: ["Sedan / SUV Cab", "Tempo Traveller", "Rail / Air + Local Pickup"],
    });
  } catch {
    res.status(500).json({ error: "Distance calculation failed." });
  }
});
