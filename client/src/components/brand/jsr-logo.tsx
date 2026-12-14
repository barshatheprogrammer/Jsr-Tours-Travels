import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface JsrLogoProps {
  className?: string;
  compact?: boolean;
  lightText?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "w-9 h-9",
  md: "w-11 h-11",
  lg: "w-14 h-14",
} as const;

export function JsrLogo({
  className,
  compact = false,
  lightText = false,
  size = "md",
}: JsrLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "relative rounded-full overflow-hidden bg-white ring-2 ring-amber-400/70 shadow-sm shrink-0",
          SIZE_CLASSES[size]
        )}
      >
        <Image
          src="/images/jsr-logo.jpg"
          alt="JSR Tours and Travels Logo"
          fill
          sizes="64px"
          priority
          className="object-cover"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-tight">
          <span
            className={cn(
              "font-bold tracking-tight text-base sm:text-lg",
              lightText ? "text-white" : "text-slate-900 dark:text-white"
            )}
          >
            JSR <span className="text-emerald-500">Tours &amp; Travels</span>
          </span>
          <span
            className={cn(
              "text-[10px] sm:text-[11px] font-medium tracking-wide",
              lightText ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
            )}
          >
            Your Journey, Our Responsibility.
          </span>
        </div>
      )}
    </div>
  );
}
