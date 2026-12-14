"use client";

import React from "react";
import { AlertCircle, CheckCircle2, ExternalLink, MessageCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BUSINESS_INFO } from "@/lib/business-config";
import { ENQUIRY_SUCCESS_MESSAGE } from "@/lib/emailjs";

export function EnquiryErrorAlert({
  error,
  whatsappUrl,
  onRetry,
  retrying = false,
  darkSurface = false,
}: {
  error: string;
  whatsappUrl?: string;
  onRetry?: () => void;
  retrying?: boolean;
  darkSurface?: boolean;
}) {
  return (
    <div
      role="alert"
      className={
        darkSurface
          ? "rounded-2xl bg-red-950/70 border border-red-400/50 px-4 py-3 text-xs sm:text-sm text-red-100 space-y-2.5"
          : "rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300 space-y-2.5"
      }
    >
      <div className="flex items-start gap-2.5 font-medium">
        <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
        <span>{error}</span>
      </div>
      {onRetry && (
        <div className="flex flex-wrap gap-2 pt-0.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={retrying}
            className={darkSurface ? "bg-white text-slate-900 border-white hover:bg-slate-100" : ""}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {retrying ? "Retrying..." : "Retry Submission"}
          </Button>
          <a
            href={whatsappUrl || BUSINESS_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button type="button" variant="emerald" size="sm">
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp {BUSINESS_INFO.phoneDisplay}
            </Button>
          </a>
        </div>
      )}
    </div>
  );
}

export function EnquirySuccessCard({
  referenceId,
  whatsappUrl,
  onReset,
  resetLabel = "Submit Another Enquiry",
  darkSurface = false,
  extraContent,
  extraActions,
}: {
  referenceId: string;
  whatsappUrl?: string;
  onReset?: () => void;
  resetLabel?: string;
  darkSurface?: boolean;
  extraContent?: React.ReactNode;
  extraActions?: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        darkSurface
          ? "rounded-2xl bg-white/10 backdrop-blur-md border border-emerald-400/40 p-5 space-y-4 text-left"
          : "rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-5 space-y-4"
      }
    >
      <div className="flex items-start gap-3">
        <CheckCircle2
          className={`w-6 h-6 shrink-0 mt-0.5 ${darkSurface ? "text-emerald-300" : "text-emerald-600"}`}
        />
        <div className="space-y-1">
          <p
            className={`text-xs font-bold uppercase tracking-wider ${
              darkSurface ? "text-amber-300" : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            Enquiry Reference ID: {referenceId}
          </p>
          <p
            className={`text-xs sm:text-sm font-medium leading-relaxed ${
              darkSurface ? "text-white" : "text-slate-800 dark:text-slate-100"
            }`}
          >
            {ENQUIRY_SUCCESS_MESSAGE}
          </p>
        </div>
      </div>

      {extraContent}

      <div className="flex flex-wrap gap-2.5">
        {whatsappUrl && (
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button type="button" variant="emerald" size="sm">
              <MessageCircle className="w-4 h-4" />
              Continue on WhatsApp
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        )}
        {extraActions}
        {onReset && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className={darkSurface ? "border-white/30 text-white hover:bg-white/10" : ""}
          >
            {resetLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
