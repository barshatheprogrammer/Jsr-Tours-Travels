"use client";

import React, { useCallback, useRef, useState } from "react";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { EnquiryErrorAlert, EnquirySuccessCard } from "@/components/ui/enquiry-feedback";
import { TurnstileChallenge } from "@/components/ui/turnstile-challenge";
import { SEED_DESTINATIONS } from "@/data/seed-data";
import {
  getTodayIstDateString,
  sanitizeInput,
  submitEnquiryWithEmailJs,
  validatePhoneNumber,
  validateTravelDates,
} from "@/lib/emailjs";

export function QuickEnquiryForm({ defaultDestination = "" }: { defaultDestination?: string }) {
  const { t } = useApp();
  const todayStr = getTodayIstDateString();
  const mountedAtRef = useRef<number>(Date.now());

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [destination, setDestination] = useState(defaultDestination);
  const [travelDate, setTravelDate] = useState("");
  const [travellersCount, setTravellersCount] = useState("2");
  const [budgetRange, setBudgetRange] = useState("Customised Quote");
  const [tripType, setTripType] = useState("Family Holiday");
  const [consentGiven, setConsentGiven] = useState(true);
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [retryState, setRetryState] = useState<{
    pendingRef: string | null;
    pendingBackendData: Record<string, unknown> | null;
    whatsappUrl: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    whatsappUrl: string;
    whatsappMessage: string;
  } | null>(null);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const resetFormFields = () => {
    setFullName("");
    setMobile("");
    setDestination(defaultDestination);
    setTravelDate("");
    setTravellersCount("2");
    setBudgetRange("Customised Quote");
    setTripType("Family Holiday");
    setConsentGiven(true);
    setWebsiteTrap("");
    setTurnstileToken("");
    setTurnstileResetSignal((n) => n + 1);
  };

  const resolveEnquiryType = () => {
    if (defaultDestination) return `Destination Enquiry (${defaultDestination})`;
    if (tripType === "Car Rental Only") return "Car Rental Enquiry";
    if (tripType === "Group / Corporate Tour") return "Group Tour Enquiry";
    return "Homepage Quick Enquiry";
  };

  const submitEnquiry = async (isRetry = false) => {
    setFieldError(null);

    const cleanName = sanitizeInput(fullName, 120);
    if (cleanName.length < 2) {
      setFieldError("Please enter your full name (minimum 2 characters).");
      return;
    }

    const phoneCheck = validatePhoneNumber(mobile, true);
    if (!phoneCheck.valid) {
      setFieldError(phoneCheck.error || "Please enter a valid mobile number.");
      return;
    }

    const cleanDest = sanitizeInput(destination, 160);
    if (cleanDest.length < 2) {
      setFieldError("Please select or type your preferred destination.");
      return;
    }

    const dateCheck = validateTravelDates(travelDate, undefined, false);
    if (!dateCheck.valid) {
      setFieldError(dateCheck.error || "Please enter a valid travel date.");
      return;
    }

    const count = Math.max(1, Math.min(200, Number(travellersCount) || 2));

    if (!consentGiven) {
      setFieldError("Please confirm enquiry communication consent to submit.");
      return;
    }

    setLoading(true);
    try {
      const enquiryType = resolveEnquiryType();
      const source = defaultDestination ? "destination_page" : "quick_form";

      const result = await submitEnquiryWithEmailJs({
        formKey: `quick-enquiry-${defaultDestination || "home"}`,
        endpoint: "/api/enquiries",
        referencePrefix: "ENQ",
        websiteTrap,
        turnstileToken,
        mountedAt: mountedAtRef.current,
        existingReferenceId: isRetry ? retryState?.pendingRef : null,
        existingBackendData: isRetry ? retryState?.pendingBackendData : null,
        backendPayload: {
          fullName: cleanName,
          mobile: phoneCheck.normalized,
          destination: cleanDest,
          travelDate,
          travellersCount: count,
          budgetRange,
          tripType,
          source,
          consentGiven,
        },
        templateInput: {
          name: cleanName,
          phone: phoneCheck.normalized,
          email: "",
          enquiryType,
          destination: cleanDest,
          packageName: "",
          travelDate,
          returnDate: "",
          travellers: `${count} Travellers`,
          budget: budgetRange,
          pickupLocation: "",
          callbackTime: "",
          message: `Trip Type: ${tripType}`,
        },
      });

      if (!result.ok) {
        setFieldError(result.error || "Unable to submit enquiry.");
        if (!result.isValidationError) {
          setRetryState({
            pendingRef: result.pendingReferenceId || null,
            pendingBackendData: result.pendingBackendData || null,
            whatsappUrl: result.whatsappUrl,
          });
        } else {
          setRetryState(null);
        }
        return;
      }

      setRetryState(null);
      setSubmitted({
        referenceCode: result.referenceId,
        whatsappUrl: result.whatsappUrl,
        whatsappMessage: result.whatsappMessage,
      });
      resetFormFields();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitEnquiry(false);
  };

  return (
    <section
      id="quick-enquiry"
      aria-label="Quick Travel Enquiry Form"
      className="relative z-20 -mt-6 sm:-mt-10 lg:-mt-12 max-w-6xl mx-auto px-4 sm:px-6"
    >
      <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t("form.quickTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t("form.quickSubtitle")}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 w-fit">
            <MessageCircle className="w-3.5 h-3.5" />
            Direct WhatsApp +91 7679829350
          </span>
        </div>

        {submitted ? (
          <EnquirySuccessCard
            referenceId={submitted.referenceCode}
            whatsappUrl={submitted.whatsappUrl}
            onReset={() => setSubmitted(null)}
            extraContent={
              submitted.whatsappMessage ? (
                <pre className="text-xs bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-emerald-200 dark:border-slate-700 whitespace-pre-wrap text-slate-700 dark:text-slate-200 font-sans">
                  {submitted.whatsappMessage}
                </pre>
              ) : undefined
            }
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Honeypot for spam bots */}
            <input
              type="text"
              name="websiteTrap"
              value={websiteTrap}
              onChange={(e) => setWebsiteTrap(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {fieldError && (
              <EnquiryErrorAlert
                error={fieldError}
                whatsappUrl={retryState?.whatsappUrl}
                onRetry={retryState ? () => submitEnquiry(true) : undefined}
                retrying={loading}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label htmlFor="qe-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.fullName")} *
                </label>
                <input
                  id="qe-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Anirban Chatterjee"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="qe-mobile" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.mobile")} (+91 / Intl) *
                </label>
                <input
                  id="qe-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="qe-dest" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.destination")} *
                </label>
                <input
                  id="qe-dest"
                  list="jsr-destination-options"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Darjeeling, Sikkim, Kashmir..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <datalist id="jsr-destination-options">
                  {SEED_DESTINATIONS.map((d) => (
                    <option key={d.slug} value={d.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="qe-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.travelDate")}
                </label>
                <input
                  id="qe-date"
                  type="date"
                  min={todayStr}
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="qe-travellers" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.travellers")}
                </label>
                <input
                  id="qe-travellers"
                  type="number"
                  min={1}
                  max={150}
                  value={travellersCount}
                  onChange={(e) => setTravellersCount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="qe-budget" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.budget")}
                </label>
                <select
                  id="qe-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option>Customised Quote</option>
                  <option>Under ₹15,000 per person</option>
                  <option>₹15,000 – ₹30,000 per person</option>
                  <option>₹30,000 – ₹50,000 per person</option>
                  <option>₹50,000+ Premium Holiday</option>
                </select>
              </div>

              <div>
                <label htmlFor="qe-type" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("form.tripType")}
                </label>
                <select
                  id="qe-type"
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option>Family Holiday</option>
                  <option>Honeymoon</option>
                  <option>Adventure / Hills</option>
                  <option>Weekend Getaway</option>
                  <option>Group / Corporate Tour</option>
                  <option>Pilgrimage Tour</option>
                  <option>Car Rental Only</option>
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  type="submit"
                  variant="emerald"
                  className="w-full h-[42px] font-bold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      {t("form.submit")}
                    </>
                  )}
                </Button>
              </div>
            </div>

            <TurnstileChallenge
              onTokenChange={handleTurnstileToken}
              resetSignal={turnstileResetSignal}
            />

            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t("form.consent")}</span>
            </label>
          </form>
        )}
      </div>
    </section>
  );
}
