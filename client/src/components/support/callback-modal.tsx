"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { JsrLogo } from "@/components/brand/jsr-logo";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { EnquiryErrorAlert, EnquirySuccessCard } from "@/components/ui/enquiry-feedback";
import { TurnstileChallenge } from "@/components/ui/turnstile-challenge";
import {
  sanitizeInput,
  submitEnquiryWithEmailJs,
  validatePhoneNumber,
} from "@/lib/emailjs";

export function CallbackModal() {
  const { isCallbackOpen, setIsCallbackOpen } = useApp();
  const mountedAtRef = useRef<number>(Date.now());

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredTime, setPreferredTime] = useState("10:00 AM – 1:00 PM");
  const [enquiryCategory, setEnquiryCategory] = useState("Tour Package Quotation");
  const [message, setMessage] = useState("");
  const [consentGiven, setConsentGiven] = useState(true);
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryState, setRetryState] = useState<{
    pendingRef: string | null;
    pendingBackendData: Record<string, unknown> | null;
    whatsappUrl: string;
  } | null>(null);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    if (isCallbackOpen) {
      mountedAtRef.current = Date.now();
    }
  }, [isCallbackOpen]);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  if (!isCallbackOpen) return null;

  const resetFormFields = () => {
    setCustomerName("");
    setPhone("");
    setPreferredTime("10:00 AM – 1:00 PM");
    setEnquiryCategory("Tour Package Quotation");
    setMessage("");
    setConsentGiven(true);
    setWebsiteTrap("");
    setTurnstileToken("");
    setTurnstileResetSignal((n) => n + 1);
  };

  const submitCallback = async (isRetry = false) => {
    setError(null);

    const cleanName = sanitizeInput(customerName, 120);
    if (cleanName.length < 2) {
      setError("Please enter your full name (minimum 2 characters).");
      return;
    }

    const phoneCheck = validatePhoneNumber(phone, true);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || "Please enter a valid mobile number.");
      return;
    }

    if (!consentGiven) {
      setError("Please confirm permission for us to call you back.");
      return;
    }

    const cleanMessage = sanitizeInput(message, 1000);

    setLoading(true);
    try {
      const result = await submitEnquiryWithEmailJs({
        formKey: "callback-modal",
        endpoint: "/api/callbacks",
        referencePrefix: "CBK",
        websiteTrap,
        turnstileToken,
        mountedAt: mountedAtRef.current,
        existingReferenceId: isRetry ? retryState?.pendingRef : null,
        existingBackendData: isRetry ? retryState?.pendingBackendData : null,
        backendPayload: {
          customerName: cleanName,
          phone: phoneCheck.normalized,
          preferredTime,
          enquiryCategory,
          message: cleanMessage,
        },
        templateInput: {
          name: cleanName,
          phone: phoneCheck.normalized,
          email: "",
          enquiryType: `Callback Request (${enquiryCategory})`,
          destination: "",
          packageName: "",
          travelDate: "",
          returnDate: "",
          travellers: "",
          budget: "",
          pickupLocation: "",
          callbackTime: preferredTime,
          message: cleanMessage || `Callback requested regarding ${enquiryCategory}`,
        },
      });

      if (!result.ok) {
        setError(result.error || "Could not submit callback request.");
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
      });
      resetFormFields();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCallback(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="callback-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative">
        <button
          type="button"
          onClick={() => {
            setIsCallbackOpen(false);
            setSubmitted(null);
            setError(null);
          }}
          aria-label="Close callback modal"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <JsrLogo compact size="md" />
          <div>
            <h2 id="callback-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Request a Call Back
            </h2>
            <p className="text-xs text-slate-500">JSR Tours and Travels will reach out at your chosen time.</p>
          </div>
        </div>

        {submitted ? (
          <EnquirySuccessCard
            referenceId={submitted.referenceCode}
            whatsappUrl={submitted.whatsappUrl}
            resetLabel="Done"
            onReset={() => {
              setSubmitted(null);
              setIsCallbackOpen(false);
            }}
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3 mt-4">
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

            {error && (
              <EnquiryErrorAlert
                error={error}
                whatsappUrl={retryState?.whatsappUrl}
                onRetry={retryState ? () => submitCallback(true) : undefined}
                retrying={loading}
              />
            )}

            <div>
              <label htmlFor="cb-name" className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                id="cb-name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cb-phone" className="block text-xs font-semibold mb-1">Mobile Number (+91) *</label>
              <input
                id="cb-phone"
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cb-time" className="block text-xs font-semibold mb-1">Preferred Time</label>
                <select
                  id="cb-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs"
                >
                  <option>10:00 AM – 1:00 PM</option>
                  <option>1:00 PM – 4:00 PM</option>
                  <option>4:00 PM – 8:00 PM</option>
                  <option>Anytime Today</option>
                </select>
              </div>
              <div>
                <label htmlFor="cb-category" className="block text-xs font-semibold mb-1">Enquiry Category</label>
                <select
                  id="cb-category"
                  value={enquiryCategory}
                  onChange={(e) => setEnquiryCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs"
                >
                  <option>Tour Package Quotation</option>
                  <option>Car / Tempo Rental</option>
                  <option>Customised Holiday</option>
                  <option>Hotel Booking Enquiry</option>
                  <option>Flight / Train Assistance</option>
                  <option>Active Trip Assistance</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="cb-message" className="block text-xs font-semibold mb-1">Additional Message</label>
              <textarea
                id="cb-message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Destination, travel dates, or questions..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <TurnstileChallenge
              onTokenChange={handleTurnstileToken}
              resetSignal={turnstileResetSignal}
            />

            <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 rounded"
              />
              <span>I consent to JSR Tours and Travels calling or messaging me back.</span>
            </label>

            <Button type="submit" variant="emerald" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting WhatsApp...
                </>
              ) : (
                "Request Call Back via WhatsApp"
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
