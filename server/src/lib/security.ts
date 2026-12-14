import crypto from "crypto";

/**
 * Validates Indian mobile numbers (10 digits starting with 6-9, with optional +91/91/0)
 * as well as valid international E.164 phone numbers (+[1-9][0-9]{6,14}).
 */
export function validatePhoneNumber(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const cleaned = raw.replace(/[\s\-().]/g, "").trim();
  if (!cleaned) {
    return { valid: false, normalized: "", error: "Mobile number is required." };
  }

  // Indian mobile with +91 or 91 or leading 0 or bare 10 digits
  if (/^(\+91|91|0)?[6-9]\d{9}$/.test(cleaned)) {
    const tenDigits = cleaned.slice(-10);
    return { valid: true, normalized: `+91${tenDigits}` };
  }

  // International phone number (+country code + 7 to 15 digits)
  if (/^\+[1-9]\d{6,14}$/.test(cleaned) && !cleaned.startsWith("+91")) {
    return { valid: true, normalized: cleaned };
  }

  return {
    valid: false,
    normalized: cleaned,
    error: "Enter a valid 10-digit Indian mobile number (+91) or international number (+country code).",
  };
}

export function validateFutureOrTodayDate(dateStr: string): boolean {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const todayIst = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return dateStr >= todayIst;
}

export function sanitizeText(value: string | undefined | null, maxLen = 1000): string {
  if (!value) return "";
  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function generateReferenceCode(prefix: "ENQ" | "BKG" | "CBK" | "PAY"): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `JSR-${prefix}-${y}${m}${d}-${rand}`;
}

// Password hashing using Node built-in scrypt (no native compilation issues)
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// Session token signing
function getSessionSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  // Ephemeral deterministic fallback for local development only
  return crypto
    .createHash("sha256")
    .update(`jsr-dev-secret-${process.cwd()}`)
    .digest("hex");
}

export interface AdminSessionPayload {
  id: string;
  email: string;
  fullName: string;
  role: "super_admin" | "manager" | "editor" | "support";
  exp: number;
}

export function signAdminSession(payload: Omit<AdminSessionPayload, "exp">, ttlHours = 12): string {
  const fullPayload: AdminSessionPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSession(token: string | undefined): AdminSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as AdminSessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface CustomerSessionPayload {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  exp: number;
}

export function signUserSession(
  payload: Omit<CustomerSessionPayload, "exp">,
  ttlDays = 7
): string {
  const fullPayload: CustomerSessionPayload = {
    ...payload,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyUserSession(token: string | undefined): CustomerSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as CustomerSessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Simple sliding-window in-memory rate limiter for API protection
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

export async function verifyTurnstileToken(token?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Optional unless configured
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}
