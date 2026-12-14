"use client";

import React, { useCallback, useRef, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryErrorAlert, EnquirySuccessCard } from "@/components/ui/enquiry-feedback";
import { TurnstileChallenge } from "@/components/ui/turnstile-challenge";
import {
  sanitizeInput,
  submitEnquiryWithEmailJs,
  validateEmailAddress,
  validatePhoneNumber,
} from "@/lib/emailjs";

export function NewsletterSection() {
  const mountedAtRef = useRef<number>(Date.now());

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(true);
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
  const [success, setSuccess] = useState<{
    referenceCode: string;
    whatsappUrl: string;
    token?: string;
  } | null>(null);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const resetFormFields = () => {
    setName("");
    setEmail("");
    setMobile("");
    setMarketingConsent(true);
    setWebsiteTrap("");
    setTurnstileToken("");
    setTurnstileResetSignal((n) => n + 1);
  };

  const submitSubscription = async (isRetry = false) => {
    setError(null);

    const cleanName = sanitizeInput(name, 120);
    if (cleanName.length < 2) {
      setError("Please enter your full name (minimum 2 characters).");
      return;
    }

    const emailCheck = validateEmailAddress(email, true);
    if (!emailCheck.valid) {
      setError(emailCheck.error || "Please enter a valid email address.");
      return;
    }

    const phoneCheck = validatePhoneNumber(mobile, false);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || "Please enter a valid mobile number.");
      return;
    }

    if (!marketingConsent) {
      setError("Please provide explicit consent to subscribe to travel newsletters.");
      return;
    }

    setLoading(true);
    try {
      const result = await submitEnquiryWithEmailJs({
        formKey: "newsletter-form",
        endpoint: "/api/newsletter",
        referencePrefix: "NWS",
        websiteTrap,
        turnstileToken,
        mountedAt: mountedAtRef.current,
        existingReferenceId: isRetry ? retryState?.pendingRef : null,
        existingBackendData: isRetry ? retryState?.pendingBackendData : null,
        openWhatsAppOnSuccess: false,
        backendPayload: {
          name: cleanName,
          email: emailCheck.normalized,
          mobile: phoneCheck.normalized,
          marketingConsent: true,
        },
        templateInput: {
          name: cleanName,
          phone: phoneCheck.normalized,
          email: emailCheck.normalized,
          enquiryType: "Newsletter Signup",
          destination: "",
          packageName: "",
          travelDate: "",
          returnDate: "",
          travellers: "",
          budget: "",
          pickupLocation: "",
          callbackTime: "",
          message: "Customer subscribed to seasonal offers and travel updates with explicit consent.",
        },
      });

      if (!result.ok) {
        setError(result.error || "Unable to subscribe.");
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
      const token =
        typeof result.backendData?.unsubscribeToken === "string"
          ? result.backendData.unsubscribeToken
          : undefined;
      setSuccess({
        referenceCode: result.referenceId,
        whatsappUrl: result.whatsappUrl,
        token,
      });
      resetFormFields();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitSubscription(false);
  };

  return (
    <section id="newsletter" className="py-16 sm:py-20 bg-gradient-to-r from-[#0F172A] via-[#064E3B] to-[#0F172A] text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold">
          <MailCheck className="w-4 h-4" />
          Newsletter &amp; Seasonal Updates
        </div>
        <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold">
          Your Next Adventure Starts Here!
        </h2>
        <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto">
          Subscribe to receive exclusive travel offers, destination inspiration, seasonal packages, and exciting holiday updates from JSR Tours and Travels.
        </p>

        {success ? (
          <div className="max-w-xl mx-auto">
            <EnquirySuccessCard
              darkSurface
              referenceId={success.referenceCode}
              whatsappUrl={success.whatsappUrl}
              resetLabel="Subscribe Another Email"
              onReset={() => setSuccess(null)}
              extraContent={
                success.token ? (
                  <p className="text-xs text-slate-300">
                    You can unsubscribe anytime via{" "}
                    <a
                      href={`/api/newsletter?unsubscribe=${success.token}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-amber-300"
                    >
                      this unsubscribe link
                    </a>
                    .
                  </p>
                ) : undefined
              }
            />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-5 sm:p-6 text-left space-y-4"
          >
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
                darkSurface
                error={error}
                whatsappUrl={retryState?.whatsappUrl}
                onRetry={retryState ? () => submitSubscription(true) : undefined}
                retrying={loading}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                aria-label="Your Name"
                className="rounded-xl bg-white text-slate-900 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                aria-label="Email Address"
                className="rounded-xl bg-white text-slate-900 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Mobile (Optional)"
                aria-label="Mobile Number"
                className="rounded-xl bg-white text-slate-900 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <TurnstileChallenge
              onTokenChange={handleTurnstileToken}
              resetSignal={turnstileResetSignal}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-start gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 rounded"
                />
                <span>I agree to receive travel newsletters and seasonal updates from JSR Tours and Travels.</span>
              </label>

              <Button type="submit" variant="gold" size="lg" className="font-bold shrink-0" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Subscribing...
                  </>
                ) : (
                  "Subscribe"
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
