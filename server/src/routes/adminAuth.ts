import { Router } from "express";
import { appendAuditLog, mutateDb, readDb } from "../lib/db/store";
import { getClientIp } from "../lib/request";
import {
  checkRateLimit,
  hashPassword,
  signAdminSession,
  verifyAdminSession,
  verifyPassword,
} from "../lib/security";

export const adminAuthRouter = Router();

adminAuthRouter.get("/", (req, res) => {
  const db = readDb();
  const session = verifyAdminSession(req.cookies?.jsr_admin_session);
  res.json({
    needsSetup: db.admins.length === 0,
    authenticated: Boolean(session),
    user: session,
  });
});

adminAuthRouter.post("/", (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-auth:${ip}`, 15, 60_000)) {
      res.status(429).json({ error: "Too many authentication attempts." });
      return;
    }

    const body = (req.body || {}) as {
      action?: "login" | "setup" | "logout" | "change_password";
      email?: string;
      password?: string;
      fullName?: string;
      newPassword?: string;
    };

    if (body.action === "logout") {
      res.clearCookie("jsr_admin_session", { path: "/" });
      res.json({ ok: true });
      return;
    }

    if (body.action === "setup") {
      const db = readDb();
      if (db.admins.length > 0) {
        res.status(400).json({ error: "Admin account is already initialized." });
        return;
      }
      const email = (body.email || "").trim().toLowerCase();
      const password = body.password || "";
      const fullName = (body.fullName || "JSR Administrator").trim();
      if (!email.includes("@") || password.length < 8) {
        res.status(400).json({
          error: "Valid email and password (minimum 8 characters) are required.",
        });
        return;
      }

      const admin = mutateDb((draft) => {
        const created = {
          id: `adm-${Date.now()}`,
          email,
          fullName,
          role: "super_admin" as const,
          passwordHash: hashPassword(password),
          isActive: true,
          lastLoginAt: new Date().toISOString(),
        };
        draft.admins.push(created);
        appendAuditLog(draft, {
          actorEmail: email,
          actorRole: "super_admin",
          action: "ADMIN_INITIAL_SETUP",
          entityType: "administrators",
          entityId: created.id,
          details: "Initial Super Admin created.",
        });
        return created;
      });

      const token = signAdminSession({
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
      });

      res.cookie("jsr_admin_session", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12 * 1000,
      });
      res.json({
        ok: true,
        user: { id: admin.id, email: admin.email, fullName: admin.fullName, role: admin.role },
      });
      return;
    }

    if (body.action === "change_password") {
      const session = verifyAdminSession(req.cookies?.jsr_admin_session);
      if (!session) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      if (!body.password || !body.newPassword || body.newPassword.length < 8) {
        res.status(400).json({
          error: "Current password and new password (min 8 chars) are required.",
        });
        return;
      }
      const ok = mutateDb((draft) => {
        const adm = draft.admins.find((a) => a.id === session.id);
        if (!adm || !verifyPassword(body.password!, adm.passwordHash)) return false;
        adm.passwordHash = hashPassword(body.newPassword!);
        appendAuditLog(draft, {
          actorEmail: session.email,
          actorRole: session.role,
          action: "PASSWORD_CHANGED",
          entityType: "administrators",
          entityId: adm.id,
          details: "Administrator updated password.",
        });
        return true;
      });
      if (!ok) {
        res.status(400).json({ error: "Current password is incorrect." });
        return;
      }
      res.json({ ok: true });
      return;
    }

    // Standard login
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const db = readDb();
    const admin = db.admins.find((a) => a.email === email && a.isActive);
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    mutateDb((draft) => {
      const target = draft.admins.find((a) => a.id === admin.id);
      if (target) target.lastLoginAt = new Date().toISOString();
      appendAuditLog(draft, {
        actorEmail: admin.email,
        actorRole: admin.role,
        action: "ADMIN_LOGIN",
        entityType: "administrators",
        entityId: admin.id,
        details: "Successful admin login.",
      });
    });

    const token = signAdminSession({
      id: admin.id,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
    });

    res.cookie("jsr_admin_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12 * 1000,
    });
    res.json({
      ok: true,
      user: { id: admin.id, email: admin.email, fullName: admin.fullName, role: admin.role },
    });
  } catch {
    res.status(500).json({ error: "Authentication error." });
  }
});
