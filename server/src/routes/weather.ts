import { Router } from "express";

export const weatherRouter = Router();

weatherRouter.get("/", async (req, res) => {
  const query = typeof req.query.q === "string" && req.query.q ? req.query.q : "Darjeeling,IN";
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    res.json({
      configured: false,
      query,
      message:
        "Live weather feed is not configured yet (OPENWEATHER_API_KEY not set). Refer to seasonal travel guidance below.",
    });
    return;
  }

  try {
    const currentRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&units=metric&appid=${apiKey}`
    );
    if (!currentRes.ok) {
      res.json({
        configured: true,
        error: `Weather provider returned HTTP ${currentRes.status}`,
      });
      return;
    }
    const current = (await currentRes.json()) as {
      name: string;
      main: { temp: number; feels_like: number; humidity: number };
      weather: Array<{ main: string; description: string }>;
      wind: { speed: number };
      dt: number;
    };

    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(query)}&units=metric&cnt=8&appid=${apiKey}`
    );
    const forecastJson = forecastRes.ok
      ? ((await forecastRes.json()) as {
          list?: Array<{ dt_txt: string; main: { temp: number }; weather: Array<{ main: string }> }>;
        })
      : { list: [] };

    res.json({
      configured: true,
      location: current.name,
      temperatureC: Math.round(current.main.temp),
      feelsLikeC: Math.round(current.main.feels_like),
      humidity: current.main.humidity,
      windSpeedKmh: Math.round((current.wind?.speed || 0) * 3.6),
      condition: current.weather?.[0]?.main || "Clear",
      description: current.weather?.[0]?.description || "",
      updatedAt: new Date(current.dt * 1000).toISOString(),
      forecast: (forecastJson.list || []).slice(0, 5).map((item) => ({
        time: item.dt_txt,
        tempC: Math.round(item.main.temp),
        condition: item.weather?.[0]?.main || "",
      })),
    });
  } catch {
    res.json({
      configured: true,
      error: "Unable to reach weather API right now.",
    });
  }
});
