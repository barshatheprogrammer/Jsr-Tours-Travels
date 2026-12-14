import { Router } from "express";
import { z } from "zod";
import { mutateDb, readDb } from "../lib/db/store";
import { getClientIp } from "../lib/request";
import {
  checkRateLimit,
  hashPassword,
  sanitizeText,
  signUserSession,
  validatePhoneNumber,
  verifyPassword,
  verifyUserSession,
} from "../lib/security";

export const authRouter = Router();

const COOKIE_NAME = "jsr_user_session";

const signUpSchema = z.object({
  action: z.literal("signup"),
  fullName: z.string().min(2, "Full name is required.").max(120),
  email: z.string().email("Please enter a valid email address.").max(160),
  phone: z.string().max(25).optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters.").max(120),
});

const signInSchema = z.object({
  action: z.literal("signin"),
  email: z.string().email("Please enter a valid email address.").max(160),
  password: z.string().min(1, "Password is required.").max(120),
});

authRouter.get("/", (req, res) => {
  const session = verifyUserSession(req.cookies?.[COOKIE_NAME]);
  if (!session) {
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({
    authenticated: true,
    user: {
      id: session.id,
      fullName: session.fullName,
      email: session.email,
      phone: session.phone,
    },
  });
});

authRouter.post("/", (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`user-auth:${ip}`, 20, 60_000)) {
      res.status(429).json({ error: "Too many authentication attempts. Please wait a minute." });
      return;
    }

    const action = req.body?.action as string | undefined;

    if (action === "signout") {
      res.clearCookie(COOKIE_NAME, { path: "/" });
      res.json({ ok: true });
      return;
    }

    if (action === "signup") {
      const parsed = signUpSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || "Invalid sign up details.",
        });
        return;
      }

      const emailLower = parsed.data.email.trim().toLowerCase();
      let normalizedPhone: string | undefined;
      if (parsed.data.phone && parsed.data.phone.trim()) {
        const phoneCheck = validatePhoneNumber(parsed.data.phone);
        if (!phoneCheck.valid) {
          res.status(400).json({ error: phoneCheck.error });
          return;
        }
        normalizedPhone = phoneCheck.normalized;
      }

      const db = readDb();
      if (db.users.some((u) => u.email === emailLower)) {
        res.status(409).json({
          error: "An account with this email already exists. Please sign in instead.",
        });
        return;
      }

      const cleanName = sanitizeText(parsed.data.fullName, 120);
      const now = new Date().toISOString();
      const created = mutateDb((draft) => {
        const user = {
          id: `usr-${Date.now()}`,
          fullName: cleanName,
          email: emailLower,
          phone: normalizedPhone,
          passwordHash: hashPassword(parsed.data.password),
          createdAt: now,
          lastLoginAt: now,
        };
        draft.users.unshift(user);
        return user;
      });

      const token = signUserSession({
        id: created.id,
        email: created.email,
        fullName: created.fullName,
        phone: created.phone,
      });

      res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(201).json({
        ok: true,
        user: {
          id: created.id,
          fullName: created.fullName,
          email: created.email,
          phone: created.phone,
        },
      });
      return;
    }

    if (action === "signin") {
      const parsed = signInSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || "Please enter your email and password.",
        });
        return;
      }

      const emailLower = parsed.data.email.trim().toLowerCase();
      const db = readDb();
      const user = db.users.find((u) => u.email === emailLower);
      if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }

      mutateDb((draft) => {
        const target = draft.users.find((u) => u.id === user.id);
        if (target) target.lastLoginAt = new Date().toISOString();
      });

      const token = signUserSession({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
      });

      res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.json({
        ok: true,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
        },
      });
      return;
    }

    res.status(400).json({ error: "Unsupported auth action." });
  } catch {
    res.status(500).json({ error: "Unable to process authentication request." });
  }
});
