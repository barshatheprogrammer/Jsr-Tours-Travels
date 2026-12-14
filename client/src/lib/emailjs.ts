import emailjs from "@emailjs/browser";
import { BUSINESS_INFO, buildWhatsAppUrl } from "@/lib/business-config";

export const EMAILJS_CONFIG = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_x7jze4d",
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_da1rlhi",
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "vxumb4S8b_aC7_8OM",
} as const;

export const ENQUIRY_SUCCESS_MESSAGE =
  "Thank you for contacting JSR Tours and Travels! Your details are saved and connected directly to our WhatsApp (+91 7679829350).";

export const ENQUIRY_ERROR_MESSAGE =
  "We could not submit your enquiry at this moment. Please try again or contact us directly via WhatsApp at +91 7679829350.";

const NOT_APPLICABLE = "Not applicable";
const THROTTLE_COOLDOWN_MS = 10_000;
const WINDOW_LIMIT_MS = 5 * 60_000;
const MAX_SUBMISSIONS_PER_WINDOW = 6;
const DUPLICATE_TTL_MS = 2 * 60_000;
const MIN_HUMAN_INTERACTION_MS = 400;
const STORAGE_KEY = "jsr_enquiry_guard_v1";

export type ReferencePrefix = "ENQ" | "BKG" | "CBK" | "NWS";

export interface EmailJsTemplateParams extends Record<string, string> {
  name: string;
  phone: string;
  email: string;
  enquiry_type: string;
  destination: string;
  package_name: string;
  travel_date: string;
  return_date: string;
  travellers: string;
  budget: string;
  pickup_location: string;
  callback_time: string;
  message: string;
  reference_id: string;
  time: string;
  source_page: string;
}

export interface EnquiryPayloadInput {
  name: string;
  phone?: string;
  email?: string;
  enquiryType: string;
  destination?: string;
  packageName?: string;
  travelDate?: string;
  returnDate?: string;
  travellers?: string;
  budget?: string;
  pickupLocation?: string;
  callbackTime?: string;
  message?: string;
  referenceId: string;
  timeIst?: string;
  sourcePage?: string;
}

export interface GuardState {
  timestamps: number[];
  fingerprints: Record<string, { ref: string; at: number }>;
}

const memoryGuardState: GuardState = {
  timestamps: [],
  fingerprints: {},
};

const inFlightForms = new Set<string>();
let emailJsInitialized = false;

export function sanitizeInput(value: string | undefined | null, maxLen = 1500): string {
  if (!value) return "";
  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Validates Indian mobile numbers (10 digits starting with 6-9, optional +91/91/0)
 * as well as valid international E.164 phone numbers (+[1-9][0-9]{6,14}).
 */
export function validatePhoneNumber(
  raw: string,
  required = true
): { valid: boolean; normalized: string; error?: string } {
  const cleaned = raw.replace(/[\s\-().]/g, "").trim();
  if (!cleaned) {
    if (!required) return { valid: true, normalized: "" };
    return { valid: false, normalized: "", error: "Mobile number is required." };
  }

  if (/^(\+91|91|0)?[6-9]\d{9}$/.test(cleaned)) {
    const tenDigits = cleaned.slice(-10);
    return { valid: true, normalized: `+91${tenDigits}` };
  }

  if (/^\+[1-9]\d{6,14}$/.test(cleaned) && !cleaned.startsWith("+91")) {
    return { valid: true, normalized: cleaned };
  }

  return {
    valid: false,
    normalized: cleaned,
    error:
      "Please enter a valid 10-digit Indian mobile number (with optional +91) or international number (+country code).",
  };
}

export function validateEmailAddress(
  raw: string,
  required = false
): { valid: boolean; normalized: string; error?: string } {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    if (!required) return { valid: true, normalized: "" };
    return { valid: false, normalized: "", error: "Email address is required." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed) || trimmed.length > 160) {
    return {
      valid: false,
      normalized: trimmed,
      error: "Please enter a valid email address.",
    };
  }

  return { valid: true, normalized: trimmed };
}

export function getTodayIstDateString(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: BUSINESS_INFO.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

export function validateTravelDates(
  travelDate?: string,
  returnDate?: string,
  requireTravelDate = false
): { valid: boolean; error?: string } {
  const todayIst = getTodayIstDateString();
  const start = (travelDate || "").trim();
  const end = (returnDate || "").trim();

  if (requireTravelDate && !start) {
    return { valid: false, error: "Please select a valid travel date." };
  }

  if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) {
    return { valid: false, error: "Please enter a valid travel date." };
  }

  if (end && !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    return { valid: false, error: "Please enter a valid return date." };
  }

  if (start && start < todayIst) {
    return { valid: false, error: "Travel date cannot be in the past." };
  }

  if (end && !start) {
    return { valid: false, error: "Please select a travel/pickup date before selecting a return date." };
  }

  if (end && end < todayIst) {
    return { valid: false, error: "Return date cannot be in the past." };
  }

  if (start && end && end < start) {
    return { valid: false, error: "Return date cannot be earlier than travel date." };
  }

  return { valid: true };
}

export function generateClientReferenceId(prefix: ReferencePrefix = "ENQ"): string {
  const istParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_INFO.timeZone,
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const yymmdd = istParts.replace(/-/g, "");

  let hex = "";
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(3);
    window.crypto.getRandomValues(bytes);
    hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  } else {
    hex = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")
      .toUpperCase();
  }

  return `JSR-${prefix}-${yymmdd}-${hex}`;
}

export function formatIstTimestamp(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: BUSINESS_INFO.timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);
    return `${formatted} IST`;
  } catch {
    return `${date.toISOString()} (IST)`;
  }
}

export function getSourcePageUrl(): string {
  if (typeof window !== "undefined" && window.location?.href) {
    return window.location.href;
  }
  return BUSINESS_INFO.domain;
}

function travelField(value: string | undefined | null, maxLen = 500): string {
  const cleaned = sanitizeInput(value, maxLen);
  return cleaned || NOT_APPLICABLE;
}

export function buildEmailJsTemplateParams(input: EnquiryPayloadInput): EmailJsTemplateParams {
  // Never insert invalid placeholder values into email or telephone fields.
  const cleanPhone = sanitizeInput(input.phone, 30);
  const cleanEmail = sanitizeInput(input.email, 160);

  return {
    name: sanitizeInput(input.name, 120) || "Valued Traveller",
    phone: cleanPhone,
    email: cleanEmail,
    enquiry_type: sanitizeInput(input.enquiryType, 160) || "General Travel Enquiry",
    destination: travelField(input.destination, 200),
    package_name: travelField(input.packageName, 200),
    travel_date: travelField(input.travelDate, 80),
    return_date: travelField(input.returnDate, 80),
    travellers: travelField(input.travellers, 100),
    budget: travelField(input.budget, 140),
    pickup_location: travelField(input.pickupLocation, 200),
    callback_time: travelField(input.callbackTime, 120),
    message: travelField(input.message, 2000),
    reference_id: sanitizeInput(input.referenceId, 60),
    time: sanitizeInput(input.timeIst || formatIstTimestamp(), 80),
    source_page: sanitizeInput(input.sourcePage || getSourcePageUrl(), 500),
  };
}

function readGuardState(): GuardState {
  const now = Date.now();
  let state = memoryGuardState;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GuardState;
        if (Array.isArray(parsed.timestamps) && parsed.fingerprints) {
          state = parsed;
        }
      }
    } catch {
      // Fall back to in-memory guard state
    }
  }

  const timestamps = state.timestamps.filter((t) => now - t < WINDOW_LIMIT_MS);
  const fingerprints: Record<string, { ref: string; at: number }> = {};
  for (const [k, v] of Object.entries(state.fingerprints)) {
    if (v && now - v.at < DUPLICATE_TTL_MS) {
      fingerprints[k] = v;
    }
  }
  return { timestamps, fingerprints };
}

function writeGuardState(state: GuardState): void {
  memoryGuardState.timestamps = state.timestamps;
  memoryGuardState.fingerprints = state.fingerprints;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private-mode restrictions
    }
  }
}

export function buildSubmissionFingerprint(params: EmailJsTemplateParams): string {
  const raw = [
    params.name.toLowerCase(),
    params.phone,
    params.email.toLowerCase(),
    params.enquiry_type.toLowerCase(),
    params.destination.toLowerCase(),
    params.package_name.toLowerCase(),
    params.travel_date,
    params.return_date,
    params.message.toLowerCase(),
  ].join("|");

  // Simple deterministic non-PII hash for storage
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fp_${(hash >>> 0).toString(16)}`;
}

export function checkSubmissionGuards(
  fingerprint: string,
  isRetry = false
): { allowed: boolean; error?: string } {
  const state = readGuardState();
  const now = Date.now();

  const dup = state.fingerprints[fingerprint];
  if (dup) {
    return {
      allowed: false,
      error: `This enquiry has already been submitted (Reference: ${dup.ref}). Please wait a couple of minutes or contact us on WhatsApp at +91 7679829350.`,
    };
  }

  if (!isRetry && state.timestamps.length > 0) {
    const lastSentAt = state.timestamps[state.timestamps.length - 1];
    if (now - lastSentAt < THROTTLE_COOLDOWN_MS) {
      const waitSec = Math.ceil((THROTTLE_COOLDOWN_MS - (now - lastSentAt)) / 1000);
      return {
        allowed: false,
        error: `Please wait ${waitSec} seconds before submitting another enquiry.`,
      };
    }
  }

  if (state.timestamps.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    return {
      allowed: false,
      error:
        "Too many enquiries submitted in a short period. Please wait a few minutes or message us directly on WhatsApp at +91 7679829350.",
    };
  }

  return { allowed: true };
}

export function recordSuccessfulSubmission(fingerprint: string, referenceId: string): void {
  const state = readGuardState();
  const now = Date.now();
  state.timestamps.push(now);
  state.fingerprints[fingerprint] = { ref: referenceId, at: now };
  writeGuardState(state);
}

export function ensureEmailJsInitialized(): void {
  if (!emailJsInitialized) {
    emailjs.init({
      publicKey: EMAILJS_CONFIG.publicKey,
    });
    emailJsInitialized = true;
  }
}

export async function sendEnquiryEmail(
  templateParams: EmailJsTemplateParams
): Promise<{ ok: boolean; status: number }> {
  ensureEmailJsInitialized();
  const res = await emailjs.send(
    EMAILJS_CONFIG.serviceId,
    EMAILJS_CONFIG.templateId,
    templateParams,
    { publicKey: EMAILJS_CONFIG.publicKey }
  );
  return {
    ok: res.status >= 200 && res.status < 300,
    status: res.status,
  };
}

export function buildEnquiryWhatsAppMessage(params: EmailJsTemplateParams): string {
  const lines = [
    "Hello JSR Tours and Travels!",
    `Enquiry Type: ${params.enquiry_type}`,
    `Reference ID: ${params.reference_id}`,
    `Name: ${params.name}`,
    params.phone ? `Phone: ${params.phone}` : "",
    params.email ? `Email: ${params.email}` : "",
    params.destination !== NOT_APPLICABLE ? `Destination / Subject: ${params.destination}` : "",
    params.package_name !== NOT_APPLICABLE ? `Package / Vehicle: ${params.package_name}` : "",
    params.travel_date !== NOT_APPLICABLE ? `Travel Date: ${params.travel_date}` : "",
    params.return_date !== NOT_APPLICABLE ? `Return Date: ${params.return_date}` : "",
    params.travellers !== NOT_APPLICABLE ? `Travellers: ${params.travellers}` : "",
    params.budget !== NOT_APPLICABLE ? `Budget: ${params.budget}` : "",
    params.pickup_location !== NOT_APPLICABLE ? `Pickup: ${params.pickup_location}` : "",
    params.callback_time !== NOT_APPLICABLE ? `Preferred Callback: ${params.callback_time}` : "",
    params.message !== NOT_APPLICABLE ? `Message / Notes: ${params.message}` : "",
    `Submitted At: ${params.time}`,
  ].filter(Boolean);

  return lines.join("\n");
}

export function buildEnquiryWhatsAppUrl(params: EmailJsTemplateParams): string {
  return buildWhatsAppUrl(buildEnquiryWhatsAppMessage(params));
}

export interface SubmitEnquiryOptions {
  formKey: string;
  endpoint: "/api/enquiries" | "/api/bookings" | "/api/callbacks" | "/api/newsletter";
  backendPayload: Record<string, unknown>;
  referencePrefix: ReferencePrefix;
  templateInput: Omit<EnquiryPayloadInput, "referenceId" | "timeIst" | "sourcePage">;
  websiteTrap?: string;
  turnstileToken?: string;
  mountedAt?: number;
  existingReferenceId?: string | null;
  existingBackendData?: Record<string, unknown> | null;
  /** Opens JSR WhatsApp chat directly on submit (defaults to true for enquiries/bookings/contact/callbacks). */
  openWhatsAppOnSuccess?: boolean;
}

export interface SubmitEnquiryResult {
  ok: boolean;
  referenceId: string;
  whatsappUrl: string;
  whatsappMessage: string;
  templateParams?: EmailJsTemplateParams;
  backendData?: Record<string, unknown> | null;
  error?: string;
  isValidationError?: boolean;
  pendingReferenceId?: string | null;
  pendingBackendData?: Record<string, unknown> | null;
}

function extractReferenceFromBackend(
  data: Record<string, unknown> | null | undefined
): string | null {
  if (!data) return null;
  const enq = data.enquiry as { referenceCode?: string } | undefined;
  if (enq?.referenceCode) return enq.referenceCode;
  const bkg = data.booking as { referenceCode?: string } | undefined;
  if (bkg?.referenceCode) return bkg.referenceCode;
  const cbk = data.callback as { referenceCode?: string } | undefined;
  if (cbk?.referenceCode) return cbk.referenceCode;
  return null;
}

export async function submitEnquiryWithEmailJs(
  options: SubmitEnquiryOptions
): Promise<SubmitEnquiryResult> {
  const {
    formKey,
    endpoint,
    backendPayload,
    referencePrefix,
    templateInput,
    websiteTrap,
    turnstileToken,
    mountedAt,
    existingReferenceId,
    existingBackendData,
    openWhatsAppOnSuccess = true,
  } = options;

  const fallbackRef = existingReferenceId || generateClientReferenceId(referencePrefix);
  const previewParams = buildEmailJsTemplateParams({
    ...templateInput,
    referenceId: fallbackRef,
  });
  const fallbackWaMessage = buildEnquiryWhatsAppMessage(previewParams);
  const fallbackWaUrl = buildWhatsAppUrl(fallbackWaMessage);

  // Honeypot anti-spam check
  if (websiteTrap && websiteTrap.trim().length > 0) {
    return {
      ok: false,
      referenceId: fallbackRef,
      whatsappUrl: fallbackWaUrl,
      whatsappMessage: "",
      error: "Invalid form submission detected.",
      isValidationError: true,
    };
  }

  // Bot timing check (reject automated instant script posts)
  if (mountedAt && Date.now() - mountedAt < MIN_HUMAN_INTERACTION_MS) {
    return {
      ok: false,
      referenceId: fallbackRef,
      whatsappUrl: fallbackWaUrl,
      whatsappMessage: "",
      error: "Please take a moment to review your details before submitting.",
      isValidationError: true,
    };
  }

  // Turnstile verification required only when site key is configured
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (turnstileSiteKey && !turnstileToken) {
    return {
      ok: false,
      referenceId: fallbackRef,
      whatsappUrl: fallbackWaUrl,
      whatsappMessage: "",
      error: "Please complete the human verification check before submitting.",
      isValidationError: true,
    };
  }

  // Prevent concurrent double-submissions for the same form
  if (inFlightForms.has(formKey)) {
    return {
      ok: false,
      referenceId: fallbackRef,
      whatsappUrl: fallbackWaUrl,
      whatsappMessage: "",
      error: "Your enquiry is currently being processed. Please wait.",
      isValidationError: true,
    };
  }

  const fingerprint = buildSubmissionFingerprint(previewParams);
  const guardCheck = checkSubmissionGuards(fingerprint, Boolean(existingReferenceId));
  if (!guardCheck.allowed) {
    return {
      ok: false,
      referenceId: fallbackRef,
      whatsappUrl: fallbackWaUrl,
      whatsappMessage: "",
      error: guardCheck.error,
      isValidationError: true,
    };
  }

  // Open WhatsApp tab synchronously inside the click gesture so browser popup blockers allow it.
  let waWindow: Window | null = null;
  if (openWhatsAppOnSuccess && typeof window !== "undefined") {
    try {
      waWindow = window.open("", "_blank");
      if (waWindow) {
        waWindow.document.title = "Connecting to JSR Tours and Travels WhatsApp...";
        waWindow.document.body.innerHTML =
          '<p style="font-family:sans-serif;padding:24px;color:#0f172a;">Connecting your details to JSR Tours and Travels on WhatsApp...</p>';
      }
    } catch {
      waWindow = null;
    }
  }

  const closePendingWaWindow = () => {
    try {
      if (waWindow && !waWindow.closed) {
        waWindow.close();
      }
    } catch {
      // Ignore cross-origin / window close errors
    }
  };

  inFlightForms.add(formKey);
  try {
    let referenceId = existingReferenceId || "";
    let backendData: Record<string, unknown> | null = existingBackendData || null;

    // 1. Persist to backend API (unless this is a retry for an already-saved record)
    if (!existingReferenceId) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...backendPayload,
            websiteTrap: websiteTrap || "",
            turnstileToken: turnstileToken || undefined,
            emailNotificationChannel: "emailjs",
          }),
          signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
            ? AbortSignal.timeout(3500)
            : undefined,
        });

        let parsedJson: Record<string, unknown> | null = null;
        try {
          parsedJson = (await res.json()) as Record<string, unknown>;
        } catch {
          parsedJson = null;
        }

        // Strict 4xx validation / rate-limit / spam errors must stop submission
        if (res.status >= 400 && res.status < 500) {
          closePendingWaWindow();
          return {
            ok: false,
            referenceId: fallbackRef,
            whatsappUrl: fallbackWaUrl,
            whatsappMessage: "",
            error:
              (typeof parsedJson?.error === "string" && parsedJson.error) ||
              "Please check your entered details and try again.",
            isValidationError: true,
          };
        }

        if (res.ok && parsedJson) {
          backendData = parsedJson;
          referenceId = extractReferenceFromBackend(parsedJson) || fallbackRef;
        } else {
          // 5xx proxy/backend outage: still proceed directly to WhatsApp with generated referenceId
          referenceId = fallbackRef;
        }
      } catch {
        // Network / backend unreachable: still proceed directly to WhatsApp so customer enquiries arrive
        referenceId = fallbackRef;
      }
    }

    if (!referenceId) {
      referenceId = fallbackRef;
    }

    const finalParams = buildEmailJsTemplateParams({
      ...templateInput,
      referenceId,
    });
    const finalWaMessage = buildEnquiryWhatsAppMessage(finalParams);
    const finalWaUrl = buildWhatsAppUrl(finalWaMessage);

    // 2. Dispatch EmailJS notification as best-effort (never block direct WhatsApp handoff)
    try {
      await Promise.race([
        sendEnquiryEmail(finalParams),
        new Promise((_, reject) => setTimeout(() => reject(new Error("EmailJS timeout")), 2500)),
      ]);
    } catch (err) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? (err as { status?: unknown }).status
          : undefined;
      const text =
        typeof err === "object" && err !== null && "text" in err
          ? (err as { text?: unknown }).text
          : err instanceof Error
          ? err.message
          : "Unknown EmailJS error";
      console.warn("[EmailJS] Best-effort notification skipped; proceeding to WhatsApp:", {
        status,
        text,
      });
    }

    recordSuccessfulSubmission(fingerprint, referenceId);

    // 3. Connect user directly to JSR's WhatsApp with all submitted details
    if (openWhatsAppOnSuccess && typeof window !== "undefined") {
      try {
        if (waWindow && !waWindow.closed) {
          waWindow.opener = null;
          waWindow.location.href = finalWaUrl;
        } else {
          window.location.assign(finalWaUrl);
        }
      } catch {
        // Fallback link remains available on EnquirySuccessCard
      }
    }

    return {
      ok: true,
      referenceId,
      whatsappUrl: finalWaUrl,
      whatsappMessage: finalWaMessage,
      templateParams: finalParams,
      backendData,
    };
  } finally {
    inFlightForms.delete(formKey);
  }
}

export function detectEnquiryTypeFromSubject(subject: string, pathname?: string): string {
  const s = subject.toLowerCase();
  if (s.includes("hotel") || s.includes("resort") || s.includes("stay")) {
    return "Hotel Booking Enquiry";
  }
  if (s.includes("flight") || s.includes("train") || s.includes("ticket") || s.includes("rail")) {
    return "Flight and Train Booking Enquiry";
  }
  if (s.includes("car") || s.includes("cab") || s.includes("taxi") || s.includes("tempo")) {
    return "Car Rental Enquiry";
  }
  if (s.includes("group") || s.includes("corporate") || s.includes("school") || s.includes("college")) {
    return "Group Tour Enquiry";
  }
  if (s.includes("offer") || s.includes("discount") || s.includes("coupon")) {
    return "Special Offer Enquiry";
  }
  if (s.includes("custom") || s.includes("itinerary")) {
    return "Custom Tour Request";
  }
  if (pathname?.includes("/services")) {
    return "Travel Services Enquiry";
  }
  return "Contact Us Enquiry";
}
