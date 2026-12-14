import { Router } from "express";

export const currencyRouter = Router();

currencyRouter.get("/", async (req, res) => {
  const baseParam = typeof req.query.base === "string" ? req.query.base : "INR";
  const base = baseParam.toUpperCase();
  const apiKey = process.env.EXCHANGE_RATE_API_KEY;

  if (!apiKey) {
    res.json({
      configured: false,
      base,
      message:
        "Live exchange-rate API key (EXCHANGE_RATE_API_KEY) is not configured yet. Configure it in server environment variables to load live indicative rates.",
    });
    return;
  }

  try {
    const extRes = await fetch(
      `https://v6.exchangerate-api.com/v6/${apiKey}/latest/${encodeURIComponent(base)}`
    );
    if (!extRes.ok) {
      res.json({
        configured: true,
        error: `Exchange-rate service returned HTTP ${extRes.status}`,
      });
      return;
    }
    const data = (await extRes.json()) as {
      time_last_update_utc?: string;
      conversion_rates?: Record<string, number>;
    };
    res.json({
      configured: true,
      base,
      updatedAt: data.time_last_update_utc || new Date().toISOString(),
      rates: data.conversion_rates || {},
      disclaimer:
        "Rates are indicative market references only and may differ from bank, forex, or card transaction rates.",
    });
  } catch {
    res.json({
      configured: true,
      error: "Failed to fetch live exchange rates.",
    });
  }
});
