"use client";

import React, { useEffect, useState } from "react";
import { ArrowRightLeft, CloudSun, ExternalLink, MapPin, Navigation, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEED_DESTINATIONS } from "@/data/seed-data";
import { SUPPORTED_CURRENCIES } from "@/lib/business-config";

export function TravelUtilitiesSection() {
  // Weather state
  const [weatherDest, setWeatherDest] = useState("Darjeeling,IN");
  const [weatherData, setWeatherData] = useState<{
    configured: boolean;
    location?: string;
    temperatureC?: number;
    humidity?: number;
    condition?: string;
    updatedAt?: string;
    message?: string;
  } | null>(null);

  // Currency converter state
  const [amount, setAmount] = useState("10000");
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [ratesResp, setRatesResp] = useState<{
    configured: boolean;
    rates?: Record<string, number>;
    updatedAt?: string;
    disclaimer?: string;
    message?: string;
  } | null>(null);

  // Distance calculator state
  const [origin, setOrigin] = useState("Panagarh, West Bengal");
  const [destination, setDestination] = useState("Darjeeling, West Bengal");
  const [distResp, setDistResp] = useState<{
    configured: boolean;
    distanceText?: string;
    durationText?: string;
    suggestedRoute?: string;
    mapsUrl?: string;
    message?: string;
    transportOptions?: string[];
  } | null>(null);

  useEffect(() => {
    fetch(`/api/weather?q=${encodeURIComponent(weatherDest)}`)
      .then((r) => r.json())
      .then(setWeatherData)
      .catch(() => {});
  }, [weatherDest]);

  useEffect(() => {
    fetch(`/api/currency?base=${encodeURIComponent(fromCurrency)}`)
      .then((r) => r.json())
      .then(setRatesResp)
      .catch(() => {});
  }, [fromCurrency]);

  const calculateDistance = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/distance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin, destination }),
    });
    const data = await res.json();
    setDistResp(data);
  };

  const convertedValue =
    ratesResp?.configured && ratesResp.rates?.[toCurrency]
      ? (Number(amount || 0) * ratesResp.rates[toCurrency]).toFixed(2)
      : null;

  return (
    <section id="travel-utilities" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
          Smart Planning Tools
        </span>
        <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
          Travel Utilities: Weather, Currency &amp; Route Distance
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Live Destination Weather */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5">
            <CloudSun className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base">Destination Weather</h3>
          </div>
          <select
            value={weatherDest}
            onChange={(e) => setWeatherDest(e.target.value)}
            aria-label="Select destination for weather"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          >
            {SEED_DESTINATIONS.map((d) => (
              <option key={d.slug} value={d.weatherQuery}>
                {d.name} ({d.region})
              </option>
            ))}
          </select>

          {weatherData?.configured && weatherData.temperatureC !== undefined ? (
            <div className="rounded-xl bg-sky-50 dark:bg-sky-950/40 p-4 space-y-1 text-sm">
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {weatherData.temperatureC}°C • {weatherData.condition}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Humidity: {weatherData.humidity}% | Updated:{" "}
                {weatherData.updatedAt ? new Date(weatherData.updatedAt).toLocaleString() : "Now"}
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                Live Weather Feed Unconfigured
              </p>
              <p>
                {weatherData?.message ||
                  "Configure OPENWEATHER_API_KEY in server environment variables to display live destination temperatures. We never show simulated weather as live."}
              </p>
            </div>
          )}
        </div>

        {/* 2. Currency Converter */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ArrowRightLeft className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-base">Currency Converter</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-label="Amount"
              className="col-span-2 sm:col-span-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              aria-label="From currency"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-sm"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              aria-label="To currency"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-sm"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>

          {convertedValue !== null ? (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-1">
              <p className="text-xl font-bold text-emerald-800 dark:text-emerald-200">
                {amount} {fromCurrency} = {convertedValue} {toCurrency}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Updated: {ratesResp?.updatedAt} — {ratesResp?.disclaimer}
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                Indicative Exchange API Unconfigured
              </p>
              <p>
                {ratesResp?.message ||
                  "Set EXCHANGE_RATE_API_KEY in environment variables for live exchange-rate conversion."}
              </p>
            </div>
          )}
        </div>

        {/* 3. Travel Distance & Duration Calculator */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Navigation className="w-5 h-5 text-sky-600" />
            <h3 className="font-bold text-base">Distance &amp; Route Calculator</h3>
          </div>

          <form onSubmit={calculateDistance} className="space-y-2.5">
            <input
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Starting Location"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <Button type="submit" variant="sky" size="sm" className="w-full">
              <RefreshCw className="w-3.5 h-3.5" />
              Check Route &amp; Distance
            </Button>
          </form>

          {distResp && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-xs space-y-1.5">
              {distResp.configured && distResp.distanceText ? (
                <>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {distResp.distanceText} • Approx. {distResp.durationText}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">{distResp.suggestedRoute}</p>
                </>
              ) : (
                <p className="text-slate-600 dark:text-slate-300">{distResp.message}</p>
              )}
              {distResp.mapsUrl && (
                <a
                  href={distResp.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline pt-1"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Open Interactive Route in Google Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
