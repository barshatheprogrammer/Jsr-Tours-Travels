"use client";

import React, { useCallback, useRef, useState } from "react";
import {
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { EnquiryErrorAlert, EnquirySuccessCard } from "@/components/ui/enquiry-feedback";
import { TurnstileChallenge } from "@/components/ui/turnstile-challenge";
import { BUSINESS_INFO, buildWhatsAppUrl } from "@/lib/business-config";
import {
  detectEnquiryTypeFromSubject,
  sanitizeInput,
  submitEnquiryWithEmailJs,
  validateEmailAddress,
  validatePhoneNumber,
} from "@/lib/emailjs";

export function ContactSection() {
  const { setIsCallbackOpen } = useApp();
  const mountedAtRef = useRef<number>(Date.now());

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState("General Travel Enquiry");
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

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const resetFormFields = () => {
    setFullName("");
    setMobile("");
    setEmail("");
    setDestination("General Travel Enquiry");
    setMessage("");
    setConsentGiven(true);
    setWebsiteTrap("");
    setTurnstileToken("");
    setTurnstileResetSignal((n) => n + 1);
  };

  const submitContact = async (isRetry = false) => {
    setError(null);

    const cleanName = sanitizeInput(fullName, 120);
    if (cleanName.length < 2) {
      setError("Please enter your full name (minimum 2 characters).");
      return;
    }

    const phoneCheck = validatePhoneNumber(mobile, true);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || "Please enter a valid mobile number.");
      return;
    }

    const emailCheck = validateEmailAddress(email, false);
    if (!emailCheck.valid) {
      setError(emailCheck.error || "Please enter a valid email address.");
      return;
    }

    const cleanSubject = sanitizeInput(destination, 160);
    if (cleanSubject.length < 2) {
      setError("Please enter a subject or preferred destination.");
      return;
    }

    const cleanMessage = sanitizeInput(message, 2000);
    if (cleanMessage.length < 5) {
      setError("Please enter your message or travel requirements.");
      return;
    }

    if (!consentGiven) {
      setError("Please consent to enquiry-related communication.");
      return;
    }

    setLoading(true);
    try {
      const pathname = typeof window !== "undefined" ? window.location.pathname : "";
      const enquiryType = detectEnquiryTypeFromSubject(cleanSubject, pathname);
      const source = pathname.includes("/services") ? "services_page" : "contact_form";

      const result = await submitEnquiryWithEmailJs({
        formKey: "contact-form",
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
          email: emailCheck.normalized,
          destination: cleanSubject,
          message: cleanMessage,
          tripType: enquiryType,
          source,
          consentGiven,
        },
        templateInput: {
          name: cleanName,
          phone: phoneCheck.normalized,
          email: emailCheck.normalized,
          enquiryType,
          destination: cleanSubject,
          packageName: "",
          travelDate: "",
          returnDate: "",
          travellers: "",
          budget: "",
          pickupLocation: "",
          callbackTime: "",
          message: cleanMessage,
        },
      });

      if (!result.ok) {
        setError(result.error || "Unable to send contact message.");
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
    await submitContact(false);
  };

  return (
    <section id="contact" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
          Get In Touch
        </span>
        <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
          Contact JSR Tours and Travels
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Visit our travel desk in Panagarh, Paschim Bardhaman, or reach out directly via phone, WhatsApp, or email.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Info + Map */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Official Office Details
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Address</p>
                  <p className="text-slate-600 dark:text-slate-300">{BUSINESS_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Call / WhatsApp</p>
                  <a href={BUSINESS_INFO.phoneHref} className="text-emerald-600 font-semibold hover:underline">
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Email</p>
                  <a href={BUSINESS_INFO.emailHref} className="text-sky-600 hover:underline break-all">
                    {BUSINESS_INFO.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-500">{BUSINESS_INFO.businessHoursNote}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-2">
              <a href={BUSINESS_INFO.phoneHref} className="w-full sm:w-auto">
                <Button variant="sky" size="sm" className="w-full sm:w-auto">
                  <Phone className="w-3.5 h-3.5" />
                  Call Now
                </Button>
              </a>
              <a
                href={buildWhatsAppUrl("Hello JSR Tours and Travels! I would like to get in touch.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button variant="emerald" size="sm" className="w-full sm:w-auto">
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Chat
                </Button>
              </a>
              <a href={BUSINESS_INFO.emailHref} className="w-full sm:w-auto">
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  <Mail className="w-3.5 h-3.5" />
                  Email Us
                </Button>
              </a>
              <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setIsCallbackOpen(true)}>
                <PhoneCall className="w-3.5 h-3.5" />
                Request Callback
              </Button>
            </div>

            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  Emergency Travel Assistance
                </p>
                <p className="text-amber-800 dark:text-amber-300 mt-0.5">
                  {BUSINESS_INFO.emergencyNote}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Google Maps Embed + Directions */}
          <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <iframe
              title="JSR Tours and Travels Panagarh Location Map"
              src={BUSINESS_INFO.googleMapsEmbedUrl}
              loading="lazy"
              className="w-full h-64 border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                Panagarh, Darjeeling More, Paschim Bardhaman – 713148
              </span>
              <a
                href={BUSINESS_INFO.googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline shrink-0"
              >
                Get Directions <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          <h3 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-slate-900 dark:text-white mb-1">
            Send Us a Message
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Share your holiday query, corporate transport need, or custom itinerary request.
          </p>

          {submitted ? (
            <EnquirySuccessCard
              referenceId={submitted.referenceCode}
              whatsappUrl={submitted.whatsappUrl}
              resetLabel="Send Another Message"
              onReset={() => setSubmitted(null)}
            />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                  onRetry={retryState ? () => submitContact(true) : undefined}
                  retrying={loading}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="ct-name" className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    id="ct-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ct-mobile" className="block text-xs font-semibold mb-1">Mobile Number *</label>
                  <input
                    id="ct-mobile"
                    required
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="ct-email" className="block text-xs font-semibold mb-1">Email Address</label>
                  <input
                    id="ct-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ct-subject" className="block text-xs font-semibold mb-1">Subject / Destination *</label>
                  <input
                    id="ct-subject"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ct-message" className="block text-xs font-semibold mb-1">Your Message *</label>
                <textarea
                  id="ct-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share travel dates, preferred hotels, group size, or pickup city..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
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
                <span>I consent to JSR Tours and Travels contacting me regarding this enquiry.</span>
              </label>

              <Button type="submit" variant="emerald" size="lg" className="w-full font-bold" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Connecting WhatsApp...
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-4 h-4" />
                    Send Message via WhatsApp
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
