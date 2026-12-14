"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, X } from "lucide-react";
import { JsrLogo } from "@/components/brand/jsr-logo";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { sanitizeInput, validateEmailAddress, validatePhoneNumber } from "@/lib/emailjs";
import type { AuthUserProfile } from "@/types/travel";

export function AuthModal() {
  const { authModalMode, openAuthModal, closeAuthModal, setAuthUser } = useApp();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  }, [authModalMode]);

  if (!authModalMode) return null;

  const isSignUp = authModalMode === "signup";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailCheck = validateEmailAddress(email, true);
    if (!emailCheck.valid) {
      setError(emailCheck.error || "Please enter a valid email address.");
      return;
    }

    if (isSignUp) {
      const cleanName = sanitizeInput(fullName, 120);
      if (cleanName.length < 2) {
        setError("Please enter your full name (minimum 2 characters).");
        return;
      }

      const phoneCheck = validatePhoneNumber(phone, false);
      if (!phoneCheck.valid) {
        setError(phoneCheck.error || "Please enter a valid mobile number.");
        return;
      }

      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "signup",
            fullName: cleanName,
            email: emailCheck.normalized,
            phone: phoneCheck.normalized,
            password,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          user?: AuthUserProfile;
          error?: string;
        };
        if (!res.ok || !data.user) {
          setError(data.error || "Unable to create account right now.");
          return;
        }
        setAuthUser(data.user);
        setFullName("");
        setEmail("");
        setPhone("");
        setPassword("");
        setConfirmPassword("");
        closeAuthModal();
      } catch {
        setError("Unable to reach the authentication server. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "signin",
          email: emailCheck.normalized,
          password,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        user?: AuthUserProfile;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Invalid email or password.");
        return;
      }
      setAuthUser(data.user);
      setEmail("");
      setPassword("");
      closeAuthModal();
    } catch {
      setError("Unable to reach the authentication server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <JsrLogo compact size="md" />
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {isSignUp ? "Create Traveller Account" : "Sign In to JSR Travels"}
            </h2>
            <p className="text-xs text-slate-500">
              {isSignUp
                ? "Save your travel profile for faster tour & cab enquiries."
                : "Access your JSR Tours and Travels traveller account."}
            </p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => openAuthModal("signin")}
            className={`py-2 rounded-lg transition-colors cursor-pointer ${
              !isSignUp
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("signup")}
            className={`py-2 rounded-lg transition-colors cursor-pointer ${
              isSignUp
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          {error && (
            <p
              role="alert"
              className="text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-2.5 rounded-lg border border-red-200 dark:border-red-800"
            >
              {error}
            </p>
          )}

          {isSignUp && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold mb-1">
                Full Name *
              </label>
              <input
                id="auth-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold mb-1">
              Email Address *
            </label>
            <input
              id="auth-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>

          {isSignUp && (
            <div>
              <label htmlFor="auth-phone" className="block text-xs font-semibold mb-1">
                Mobile Number (+91 / Optional)
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                id="auth-password"
                required
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? "Minimum 6 characters" : "Enter your password"}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isSignUp && (
            <div>
              <label htmlFor="auth-confirm-password" className="block text-xs font-semibold mb-1">
                Confirm Password *
              </label>
              <input
                id="auth-confirm-password"
                required
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          )}

          <Button type="submit" variant="emerald" className="w-full font-bold mt-1" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isSignUp ? "Creating Account..." : "Signing In..."}
              </>
            ) : isSignUp ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
