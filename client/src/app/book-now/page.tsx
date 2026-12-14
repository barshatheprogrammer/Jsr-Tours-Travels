"use client";

import React, { Suspense, useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Download,
  Loader2,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryErrorAlert, EnquirySuccessCard } from "@/components/ui/enquiry-feedback";
import { TurnstileChallenge } from "@/components/ui/turnstile-challenge";
import { SEED_DESTINATIONS, SEED_PACKAGES } from "@/data/seed-data";
import { BOOKING_STATUSES } from "@/lib/business-config";
import {
  getTodayIstDateString,
  sanitizeInput,
  submitEnquiryWithEmailJs,
  validateEmailAddress,
  validatePhoneNumber,
  validateTravelDates,
} from "@/lib/emailjs";
import { downloadEnquirySummaryPdf } from "@/lib/pdf-brochure";

interface BookingSummarySnapshot {
  referenceCode: string;
  fullName: string;
  mobile: string;
  email: string;
  destination: string;
  packageTitle?: string;
  travelDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  pickupLocation: string;
  couponCode?: string;
  status: string;
  whatsappUrl: string;
}

function BookNowWizardInner() {
  const searchParams = useSearchParams();
  const initialPkgSlug = searchParams.get("package") || "";
  const initialDest = searchParams.get("destination") || "";
  const initialSource = searchParams.get("source") || "";
  const initialCoupon = (searchParams.get("coupon") || "").toUpperCase();
  const initialTravelDate = searchParams.get("travelDate") || "";
  const initialTravellers = searchParams.get("travellers") || "";
  const initialPickup = searchParams.get("pickup") || "";
  const initialNotes = searchParams.get("notes") || "";

  const matchedInitPkg = SEED_PACKAGES.find((p) => p.slug === initialPkgSlug);
  const todayStr = getTodayIstDateString();
  const safeInitDate =
    initialTravelDate && /^\d{4}-\d{2}-\d{2}$/.test(initialTravelDate) && initialTravelDate >= todayStr
      ? initialTravelDate
      : "";
  const mountedAtRef = useRef<number>(Date.now());

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1
  const [packageId, setPackageId] = useState(matchedInitPkg?.id || "");
  const [destination, setDestination] = useState(
    matchedInitPkg?.destinationLocation || initialDest || "Darjeeling"
  );
  const [travelDate, setTravelDate] = useState(safeInitDate);
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(
    initialTravellers && Number(initialTravellers) >= 1 ? String(Math.min(100, Number(initialTravellers))) : "2"
  );
  const [children, setChildren] = useState("0");

  // Step 2
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [pickupLocation, setPickupLocation] = useState(
    initialPickup || "Panagarh / Durgapur / NJP"
  );
  const [specialRequirements, setSpecialRequirements] = useState(initialNotes);

  // Step 3
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [couponFeedback, setCouponFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [communicationConsent, setCommunicationConsent] = useState(true);
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [retryState, setRetryState] = useState<{
    pendingRef: string | null;
    pendingBackendData: Record<string, unknown> | null;
    whatsappUrl: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<BookingSummarySnapshot | null>(null);

  const selectedPackage = SEED_PACKAGES.find((p) => p.id === packageId);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const resetFormFields = () => {
    setPackageId("");
    setDestination("Darjeeling");
    setTravelDate("");
    setReturnDate("");
    setAdults("2");
    setChildren("0");
    setFullName("");
    setMobile("");
    setEmail("");
    setPickupLocation("Panagarh / Durgapur / NJP");
    setSpecialRequirements("");
    setCouponCode("");
    setCouponFeedback(null);
    setTermsAccepted(true);
    setCommunicationConsent(true);
    setWebsiteTrap("");
    setTurnstileToken("");
    setTurnstileResetSignal((n) => n + 1);
  };

  const handleSelectPackage = (id: string) => {
    setPackageId(id);
    const pkg = SEED_PACKAGES.find((p) => p.id === id);
    if (pkg) setDestination(pkg.destinationLocation);
  };

  const validateStep1 = () => {
    setError(null);
    if (sanitizeInput(destination, 160).length < 2) {
      setError("Please select or enter a destination.");
      return;
    }
    const dateCheck = validateTravelDates(travelDate, returnDate, true);
    if (!dateCheck.valid) {
      setError(dateCheck.error || "Please select valid travel dates.");
      return;
    }
    const adultsNum = Number(adults);
    const childrenNum = Number(children);
    if (!Number.isFinite(adultsNum) || adultsNum < 1 || adultsNum > 100) {
      setError("Number of adults must be between 1 and 100.");
      return;
    }
    if (!Number.isFinite(childrenNum) || childrenNum < 0 || childrenNum > 100) {
      setError("Number of children must be between 0 and 100.");
      return;
    }
    setStep(2);
  };

  const validateStep2 = () => {
    setError(null);
    if (sanitizeInput(fullName, 120).length < 2) {
      setError("Please enter your full name (minimum 2 characters).");
      return;
    }
    const phoneCheck = validatePhoneNumber(mobile, true);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || "Enter a valid Indian (+91) or international mobile number.");
      return;
    }
    const emailCheck = validateEmailAddress(email, true);
    if (!emailCheck.valid) {
      setError(emailCheck.error || "Please enter a valid email address.");
      return;
    }
    setStep(3);
  };

  const checkCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim(),
          packageSlug: selectedPackage?.slug,
          quotedAmountInr: selectedPackage?.startingPriceInr || 0,
        }),
      });
      const data = await res.json();
      setCouponFeedback({ valid: Boolean(data.valid), message: data.message });
    } catch {
      setCouponFeedback({
        valid: false,
        message: "Unable to verify coupon right now. You may still mention it in your enquiry.",
      });
    }
  };

  const resolveBookingEnquiryType = (adultsNum: number, childrenNum: number) => {
    const cleanCoupon = couponCode.trim();
    if (initialSource === "trip_planner") return "AI Trip Planner Enquiry";
    if (selectedPackage && cleanCoupon) return "Special Offer & Tour Package Enquiry";
    if (selectedPackage) return "Tour Package Enquiry";
    if (cleanCoupon) return "Special Offer Enquiry";
    if (adultsNum + childrenNum >= 8) return "Group Tour Enquiry";
    return "Book Now / Custom Tour Request";
  };

  const submitBooking = async (isRetry = false) => {
    setError(null);

    const cleanName = sanitizeInput(fullName, 120);
    const phoneCheck = validatePhoneNumber(mobile, true);
    const emailCheck = validateEmailAddress(email, true);
    const dateCheck = validateTravelDates(travelDate, returnDate, true);
    const cleanDestination = sanitizeInput(destination, 160);
    const cleanPickup = sanitizeInput(pickupLocation, 180);
    const cleanNotes = sanitizeInput(specialRequirements, 1500);
    const cleanCoupon = sanitizeInput(couponCode, 40).toUpperCase();
    const adultsNum = Math.max(1, Math.min(100, Number(adults) || 2));
    const childrenNum = Math.max(0, Math.min(100, Number(children) || 0));

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || "Please enter a valid mobile number.");
      return;
    }
    if (!emailCheck.valid) {
      setError(emailCheck.error || "Please enter a valid email address.");
      return;
    }
    if (!dateCheck.valid) {
      setError(dateCheck.error || "Please select valid travel dates.");
      return;
    }
    if (!termsAccepted || !communicationConsent) {
      setError("Please accept Terms & Conditions and communication consent.");
      return;
    }

    const enquiryType = resolveBookingEnquiryType(adultsNum, childrenNum);
    const budgetText = selectedPackage?.startingPriceInr
      ? `₹${selectedPackage.startingPriceInr.toLocaleString("en-IN")}${cleanCoupon ? ` (Coupon: ${cleanCoupon})` : ""}`
      : cleanCoupon
      ? `Customised Quotation (Coupon: ${cleanCoupon})`
      : "Customised Quotation";

    setSubmitting(true);
    try {
      const result = await submitEnquiryWithEmailJs({
        formKey: "book-now-wizard",
        endpoint: "/api/bookings",
        referencePrefix: "BKG",
        websiteTrap,
        turnstileToken,
        mountedAt: mountedAtRef.current,
        existingReferenceId: isRetry ? retryState?.pendingRef : null,
        existingBackendData: isRetry ? retryState?.pendingBackendData : null,
        backendPayload: {
          packageId: packageId || undefined,
          packageTitle: selectedPackage?.title,
          destination: cleanDestination,
          travelDate,
          returnDate,
          adults: adultsNum,
          children: childrenNum,
          fullName: cleanName,
          mobile: phoneCheck.normalized,
          email: emailCheck.normalized,
          pickupLocation: cleanPickup,
          specialRequirements: cleanNotes,
          couponCode: cleanCoupon,
          termsAccepted,
          communicationConsent,
        },
        templateInput: {
          name: cleanName,
          phone: phoneCheck.normalized,
          email: emailCheck.normalized,
          enquiryType,
          destination: cleanDestination,
          packageName: selectedPackage?.title || "",
          travelDate,
          returnDate,
          travellers: `${adultsNum} Adults, ${childrenNum} Children`,
          budget: budgetText,
          pickupLocation: cleanPickup,
          callbackTime: "",
          message: cleanNotes || `${enquiryType} submitted via multi-step booking portal.`,
        },
      });

      if (!result.ok) {
        setError(result.error || "Unable to submit booking enquiry.");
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

      const backendBooking = result.backendData?.booking as
        | { packageTitle?: string; status?: string }
        | undefined;

      setRetryState(null);
      setSubmitted({
        referenceCode: result.referenceId,
        fullName: cleanName,
        mobile: phoneCheck.normalized,
        email: emailCheck.normalized,
        destination: cleanDestination,
        packageTitle: backendBooking?.packageTitle || selectedPackage?.title,
        travelDate,
        returnDate: returnDate || undefined,
        adults: adultsNum,
        children: childrenNum,
        pickupLocation: cleanPickup,
        couponCode: cleanCoupon || undefined,
        status: backendBooking?.status || "New Enquiry",
        whatsappUrl: result.whatsappUrl,
      });
      resetFormFields();
      setStep(4);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] sm:text-xs font-semibold">
        {[
          { num: 1, label: "Travel Details" },
          { num: 2, label: "Customer Details" },
          { num: 3, label: "Review & Offers" },
          { num: 4, label: "Confirmation" },
        ].map((item) => (
          <div
            key={item.num}
            className={`rounded-xl px-3 py-2.5 text-center border ${
              step >= item.num
                ? "bg-[#0F172A] text-white border-[#0F172A] dark:bg-emerald-600 dark:border-emerald-600"
                : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <span className="hidden sm:inline">{item.num}. </span>
            {item.label}
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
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
            onRetry={retryState && step === 3 ? () => submitBooking(true) : undefined}
            retrying={submitting}
          />
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
              Step 1: Travel Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bn-package" className="block text-xs font-semibold mb-1">Tour Package (Optional)</label>
                <select
                  id="bn-package"
                  value={packageId}
                  onChange={(e) => handleSelectPackage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                >
                  <option value="">Customised Holiday / Destination Only</option>
                  {SEED_PACKAGES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.durationLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bn-destination" className="block text-xs font-semibold mb-1">Destination *</label>
                <input
                  id="bn-destination"
                  list="book-destinations"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
                <datalist id="book-destinations">
                  {SEED_DESTINATIONS.map((d) => (
                    <option key={d.slug} value={d.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="bn-travel-date" className="block text-xs font-semibold mb-1">Travel Date *</label>
                <input
                  id="bn-travel-date"
                  type="date"
                  min={todayStr}
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bn-return-date" className="block text-xs font-semibold mb-1">Return Date (Optional)</label>
                <input
                  id="bn-return-date"
                  type="date"
                  min={travelDate || todayStr}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bn-adults" className="block text-xs font-semibold mb-1">Adults *</label>
                <input
                  id="bn-adults"
                  type="number"
                  min={1}
                  max={100}
                  value={adults}
                  onChange={(e) => setAdults(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bn-children" className="block text-xs font-semibold mb-1">Children</label>
                <input
                  id="bn-children"
                  type="number"
                  min={0}
                  max={100}
                  value={children}
                  onChange={(e) => setChildren(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button variant="emerald" size="lg" className="w-full sm:w-auto" onClick={validateStep1}>
                Continue to Customer Details
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
              Step 2: Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bn-fullname" className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  id="bn-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bn-mobile" className="block text-xs font-semibold mb-1">Mobile Number (+91 / Intl) *</label>
                <input
                  id="bn-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bn-email" className="block text-xs font-semibold mb-1">Email Address *</label>
                <input
                  id="bn-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bn-pickup" className="block text-xs font-semibold mb-1">Pickup Location</label>
                <input
                  id="bn-pickup"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="bn-notes" className="block text-xs font-semibold mb-1">Special Requirements</label>
              <textarea
                id="bn-notes"
                rows={3}
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="Hotel preference, senior citizen accessibility, vegetarian meals, vehicle choice..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              />
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-between gap-2.5 pt-2">
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button variant="emerald" size="lg" className="w-full sm:w-auto" onClick={validateStep2}>
                Review Summary &amp; Offers
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
              Step 3: Review &amp; Offers
            </h2>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 text-xs sm:text-sm space-y-1.5 break-words">
              <p><strong>Package:</strong> {selectedPackage?.title || "Customised Holiday"}</p>
              <p><strong>Destination:</strong> {destination}</p>
              <p><strong>Dates:</strong> {travelDate}{returnDate ? ` to ${returnDate}` : ""}</p>
              <p><strong>Travellers:</strong> {adults} Adults, {children} Children</p>
              <p><strong>Traveller Contact:</strong> {fullName} • {mobile} • {email}</p>
              <p><strong>Pickup:</strong> {pickupLocation}</p>
              <p>
                <strong>Quotation Status:</strong>{" "}
                {selectedPackage?.startingPriceInr
                  ? `₹${selectedPackage.startingPriceInr.toLocaleString("en-IN")} (Subject to final confirmation)`
                  : "Written Quotation will be shared after availability verification"}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="bn-coupon" className="block text-xs font-semibold">Promotional Coupon Code (Optional)</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="bn-coupon"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter code if issued"
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm uppercase font-mono"
                />
                <Button type="button" variant="outline" onClick={checkCoupon}>
                  <Tag className="w-4 h-4" />
                  Apply
                </Button>
              </div>
              {couponFeedback && (
                <p className={`text-xs ${couponFeedback.valid ? "text-emerald-600" : "text-slate-500"}`}>
                  {couponFeedback.message}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3.5 text-xs text-amber-900 dark:text-amber-200">
              <ShieldCheck className="w-4 h-4 inline mr-1.5" />
              Submitting this form creates an official <strong>Enquiry</strong> (not a confirmed booking). Online payment via Razorpay is enabled only after quotation confirmation and gateway setup.
            </div>

            <TurnstileChallenge
              onTokenChange={handleTurnstileToken}
              resetSignal={turnstileResetSignal}
            />

            <div className="space-y-2 text-xs">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 rounded"
                />
                <span>
                  I accept the{" "}
                  <Link href="/terms" className="text-emerald-600 underline">
                    Terms and Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/cancellation-policy" className="text-emerald-600 underline">
                    Cancellation &amp; Refund Policy
                  </Link>
                  .
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={communicationConsent}
                  onChange={(e) => setCommunicationConsent(e.target.checked)}
                  className="mt-0.5 rounded"
                />
                <span>I consent to receive quotation and booking updates via WhatsApp, call, SMS, or email.</span>
              </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-between gap-2.5 pt-2">
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => setStep(2)} disabled={submitting}>
                Back
              </Button>
              <Button
                variant="gold"
                size="lg"
                className="w-full sm:w-auto font-bold"
                onClick={() => submitBooking(false)}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Connecting WhatsApp...
                  </>
                ) : (
                  "Submit Booking & Connect WhatsApp"
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 4 && submitted && (
          <div className="space-y-5">
            <EnquirySuccessCard
              referenceId={submitted.referenceCode}
              whatsappUrl={submitted.whatsappUrl}
              resetLabel="Submit Another Enquiry"
              onReset={() => {
                setSubmitted(null);
                setStep(1);
              }}
              extraActions={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadEnquirySummaryPdf({
                      referenceCode: submitted.referenceCode,
                      fullName: submitted.fullName,
                      mobile: submitted.mobile,
                      email: submitted.email,
                      destination: submitted.destination,
                      packageTitle: submitted.packageTitle,
                      travelDate: submitted.travelDate,
                      returnDate: submitted.returnDate,
                      adults: submitted.adults,
                      children: submitted.children,
                      pickupLocation: submitted.pickupLocation,
                      couponCode: submitted.couponCode,
                      status: submitted.status,
                    })
                  }
                >
                  <Download className="w-4 h-4" />
                  Download Enquiry Summary PDF
                </Button>
              }
            />

            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Trackable Booking Workflow Stages ({submitted.status}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BOOKING_STATUSES.map((st) => (
                  <span
                    key={st}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      st === submitted.status
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    {st}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookNowPage() {
  return (
    <>
      <div className="bg-[#0F172A] text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Multi-Step Enquiry &amp; Booking Portal
          </p>
          <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-4xl font-bold mt-2">
            Book or Enquire About Your Journey
          </h1>
        </div>
      </div>
      <Suspense fallback={<div className="p-12 text-center text-sm">Loading booking form...</div>}>
        <BookNowWizardInner />
      </Suspense>
    </>
  );
}
