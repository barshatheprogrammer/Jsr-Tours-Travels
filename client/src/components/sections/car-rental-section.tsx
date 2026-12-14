"use client";

import React, { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { Briefcase, Car, Loader2, MessageCircle, Snowflake, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnquiryErrorAlert, EnquirySuccessCard } from "@/components/ui/enquiry-feedback";
import { TurnstileChallenge } from "@/components/ui/turnstile-challenge";
import { SEED_VEHICLES } from "@/data/seed-data";
import { buildWhatsAppUrl } from "@/lib/business-config";
import {
  getTodayIstDateString,
  sanitizeInput,
  submitEnquiryWithEmailJs,
  validatePhoneNumber,
  validateTravelDates,
} from "@/lib/emailjs";

export function CarRentalSection({ showFullForm = true }: { showFullForm?: boolean }) {
  const todayStr = getTodayIstDateString();
  const mountedAtRef = useRef<number>(Date.now());

  const [pickupLocation, setPickupLocation] = useState("Panagarh, West Bengal");
  const [dropLocation, setDropLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("07:00");
  const [returnDate, setReturnDate] = useState("");
  const [tripMode, setTripMode] = useState("Round Trip");
  const [tripScope, setTripScope] = useState("Outstation Trip");
  const [passengerCount, setPassengerCount] = useState("4");
  const [vehiclePreference, setVehiclePreference] = useState("SUV");
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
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
  const [successInfo, setSuccessInfo] = useState<{ ref: string; waUrl: string } | null>(null);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const resetFormFields = () => {
    setPickupLocation("Panagarh, West Bengal");
    setDropLocation("");
    setPickupDate("");
    setPickupTime("07:00");
    setReturnDate("");
    setTripMode("Round Trip");
    setTripScope("Outstation Trip");
    setPassengerCount("4");
    setVehiclePreference("SUV");
    setFullName("");
    setMobile("");
    setConsentGiven(true);
    setWebsiteTrap("");
    setTurnstileToken("");
    setTurnstileResetSignal((n) => n + 1);
  };

  const submitTransport = async (isRetry = false) => {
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

    const cleanPickup = sanitizeInput(pickupLocation, 160);
    const cleanDrop = sanitizeInput(dropLocation, 160);
    if (cleanPickup.length < 2 || cleanDrop.length < 2) {
      setError("Please enter both pickup location and drop location.");
      return;
    }

    const dateCheck = validateTravelDates(pickupDate, returnDate, false);
    if (!dateCheck.valid) {
      setError(dateCheck.error || "Please check your pickup and return dates.");
      return;
    }

    if (!consentGiven) {
      setError("Please consent to enquiry-related communication.");
      return;
    }

    const passengers = Math.max(1, Math.min(60, Number(passengerCount) || 4));
    const summaryMsg = `Car Rental Request: ${vehiclePreference} | ${tripScope} (${tripMode}) | Pickup: ${cleanPickup} -> Drop: ${cleanDrop} | Date: ${pickupDate || "Flexible"} ${pickupTime}${returnDate ? ` to ${returnDate}` : ""} | Passengers: ${passengers}`;

    setLoading(true);
    try {
      const result = await submitEnquiryWithEmailJs({
        formKey: "car-rental-form",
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
          destination: `${cleanPickup} to ${cleanDrop}`,
          travelDate: pickupDate,
          travellersCount: passengers,
          tripType: `${vehiclePreference} - ${tripScope} (${tripMode})`,
          source: "car_rental",
          message: summaryMsg,
          consentGiven,
        },
        templateInput: {
          name: cleanName,
          phone: phoneCheck.normalized,
          email: "",
          enquiryType: "Car Rental Enquiry",
          destination: `${cleanPickup} to ${cleanDrop}`,
          packageName: `${vehiclePreference} — ${tripScope} (${tripMode})`,
          travelDate: pickupDate ? `${pickupDate} (${pickupTime})` : "",
          returnDate,
          travellers: `${passengers} Passengers`,
          budget: "",
          pickupLocation: cleanPickup,
          callbackTime: "",
          message: summaryMsg,
        },
      });

      if (!result.ok) {
        setError(result.error || "Failed to submit transport enquiry.");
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
      setSuccessInfo({
        ref: result.referenceId,
        waUrl: result.whatsappUrl,
      });
      resetFormFields();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitTransport(false);
  };

  return (
    <section id="car-rental" className="py-16 sm:py-20 bg-slate-100/70 dark:bg-slate-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Car Rental &amp; Transportation
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
            Comfortable Vehicles for Every Group Size
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Local sightseeing, airport &amp; railway transfers (Panagarh, Durgapur, Andal, Kolkata, NJP), and outstation tours arranged via verified transport partners.
          </p>
        </div>

        {/* 6 Vehicle Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SEED_VEHICLES.map((v) => (
            <article
              key={v.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-44 bg-slate-900">
                <Image
                  src={v.imageUrl}
                  alt={v.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F172A]/85 text-amber-300 text-xs font-bold">
                  {v.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{v.name}</h3>
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <p className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-emerald-600" />
                      {v.seatingCapacity}
                    </p>
                    <p className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-sky-600" />
                      {v.luggageCapacity}
                    </p>
                    <p className="flex items-center gap-2">
                      <Snowflake className="w-3.5 h-3.5 text-amber-500" />
                      {v.acAvailable ? "AC Available (Mountain/Hill rules apply)" : "Non-AC"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {v.rentalOptions.slice(0, 3).map((opt) => (
                      <span
                        key={opt}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 italic">{v.availabilityNote}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVehiclePreference(v.category);
                      document.getElementById("transport-enquiry-form")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Request a Quote
                  </Button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello JSR Tours and Travels! I would like a rental quote for a ${v.category} (${v.seatingCapacity}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="emerald" size="sm" className="w-full">
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </Button>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Transportation Enquiry Form */}
        {showFullForm && (
          <div
            id="transport-enquiry-form"
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-md"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <Car className="w-6 h-6 text-emerald-600" />
              <div>
                <h3 className="font-[family-name:var(--font-poppins)] text-xl font-bold text-slate-900 dark:text-white">
                  Transportation &amp; Cab Enquiry Form
                </h3>
                <p className="text-xs text-slate-500">
                  Receive a clear vehicle quotation based on route, dates, and passenger count.
                </p>
              </div>
            </div>

            {successInfo ? (
              <EnquirySuccessCard
                referenceId={successInfo.ref}
                whatsappUrl={successInfo.waUrl}
                resetLabel="New Cab Enquiry"
                onReset={() => setSuccessInfo(null)}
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
                    onRetry={retryState ? () => submitTransport(true) : undefined}
                    retrying={loading}
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div>
                    <label htmlFor="cr-name" className="block text-xs font-semibold mb-1">Your Name *</label>
                    <input
                      id="cr-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-mobile" className="block text-xs font-semibold mb-1">Contact Number (+91) *</label>
                    <input
                      id="cr-mobile"
                      required
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-pickup" className="block text-xs font-semibold mb-1">Pickup Location *</label>
                    <input
                      id="cr-pickup"
                      required
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-drop" className="block text-xs font-semibold mb-1">Drop Location *</label>
                    <input
                      id="cr-drop"
                      required
                      value={dropLocation}
                      onChange={(e) => setDropLocation(e.target.value)}
                      placeholder="e.g. Kolkata Airport / Digha"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-date" className="block text-xs font-semibold mb-1">Pickup Date</label>
                    <input
                      id="cr-date"
                      type="date"
                      min={todayStr}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-time" className="block text-xs font-semibold mb-1">Pickup Time</label>
                    <input
                      id="cr-time"
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-return" className="block text-xs font-semibold mb-1">Return Date (if Round Trip)</label>
                    <input
                      id="cr-return"
                      type="date"
                      min={pickupDate || todayStr}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-vehicle" className="block text-xs font-semibold mb-1">Vehicle Preference</label>
                    <select
                      id="cr-vehicle"
                      value={vehiclePreference}
                      onChange={(e) => setVehiclePreference(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    >
                      {SEED_VEHICLES.map((v) => (
                        <option key={v.id} value={v.category}>
                          {v.category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cr-mode" className="block text-xs font-semibold mb-1">Trip Type</label>
                    <select
                      id="cr-mode"
                      value={tripMode}
                      onChange={(e) => setTripMode(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    >
                      <option>One-Way</option>
                      <option>Round Trip</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cr-scope" className="block text-xs font-semibold mb-1">Route Scope</label>
                    <select
                      id="cr-scope"
                      value={tripScope}
                      onChange={(e) => setTripScope(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    >
                      <option>Local Sightseeing</option>
                      <option>Outstation Trip</option>
                      <option>Airport / Railway Transfer</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cr-passengers" className="block text-xs font-semibold mb-1">Passenger Count</label>
                    <input
                      id="cr-passengers"
                      type="number"
                      min={1}
                      max={60}
                      value={passengerCount}
                      onChange={(e) => setPassengerCount(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button type="submit" variant="emerald" className="w-full h-[40px] font-bold" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Connecting WhatsApp...
                        </>
                      ) : (
                        <>
                          <MessageCircle className="w-4 h-4" />
                          Submit &amp; WhatsApp Quote
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <TurnstileChallenge
                  onTokenChange={handleTurnstileToken}
                  resetSignal={turnstileResetSignal}
                />

                <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consentGiven}
                    onChange={(e) => setConsentGiven(e.target.checked)}
                    className="mt-0.5 rounded"
                  />
                  <span>I consent to JSR Tours and Travels contacting me regarding this vehicle enquiry.</span>
                </label>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
