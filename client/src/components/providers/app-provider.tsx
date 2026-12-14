"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { SupportedCurrencyCode } from "@/lib/business-config";
import { translate } from "@/lib/i18n/translations";
import type { AuthUserProfile, LanguageCode } from "@/types/travel";

interface AppContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  currency: SupportedCurrencyCode;
  setCurrency: (curr: SupportedCurrencyCode) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  wishlistPackages: string[];
  wishlistDestinations: string[];
  togglePackageWishlist: (slug: string) => void;
  toggleDestinationWishlist: (slug: string) => void;
  compareSlugs: string[];
  toggleComparePackage: (slug: string) => { added: boolean; limitReached?: boolean };
  clearCompare: () => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  isCallbackOpen: boolean;
  setIsCallbackOpen: (open: boolean) => void;
  authUser: AuthUserProfile | null;
  setAuthUser: (user: AuthUserProfile | null) => void;
  authModalMode: "signin" | "signup" | null;
  openAuthModal: (mode: "signin" | "signup") => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");
  const [currency, setCurrencyState] = useState<SupportedCurrencyCode>("INR");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [wishlistPackages, setWishlistPackages] = useState<string[]>([]);
  const [wishlistDestinations, setWishlistDestinations] = useState<string[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUserProfile | null>(null);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup" | null>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("jsr_lang") as LanguageCode | null;
      if (savedLang && ["en", "bn", "hi"].includes(savedLang)) setLanguageState(savedLang);

      const savedCurr = localStorage.getItem("jsr_curr") as SupportedCurrencyCode | null;
      if (savedCurr) setCurrencyState(savedCurr);

      const savedTheme = localStorage.getItem("jsr_theme");
      if (savedTheme === "dark") {
        setTheme("dark");
        document.documentElement.classList.add("dark");
      }

      const savedWp = localStorage.getItem("jsr_wishlist_pkg");
      if (savedWp) setWishlistPackages(JSON.parse(savedWp));

      const savedWd = localStorage.getItem("jsr_wishlist_dest");
      if (savedWd) setWishlistDestinations(JSON.parse(savedWd));

      const savedComp = localStorage.getItem("jsr_compare_pkgs");
      if (savedComp) setCompareSlugs(JSON.parse(savedComp));
    } catch {
      // Ignore storage failures
    }

    fetch("/api/auth")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { authenticated?: boolean; user?: AuthUserProfile | null } | null) => {
        if (data?.authenticated && data.user) {
          setAuthUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("jsr_lang", lang);
    } catch {}
  }, []);

  const setCurrency = useCallback((curr: SupportedCurrencyCode) => {
    setCurrencyState(curr);
    try {
      localStorage.setItem("jsr_curr", curr);
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      if (next === "dark") document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      try {
        localStorage.setItem("jsr_theme", next);
      } catch {}
      return next;
    });
  }, []);

  const togglePackageWishlist = useCallback((slug: string) => {
    setWishlistPackages((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem("jsr_wishlist_pkg", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleDestinationWishlist = useCallback((slug: string) => {
    setWishlistDestinations((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem("jsr_wishlist_dest", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleComparePackage = useCallback((slug: string) => {
    let added = false;
    let limitReached = false;
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        const next = prev.filter((s) => s !== slug);
        try {
          localStorage.setItem("jsr_compare_pkgs", JSON.stringify(next));
        } catch {}
        return next;
      }
      if (prev.length >= 3) {
        limitReached = true;
        return prev;
      }
      added = true;
      const next = [...prev, slug];
      try {
        localStorage.setItem("jsr_compare_pkgs", JSON.stringify(next));
      } catch {}
      return next;
    });
    return { added, limitReached };
  }, []);

  const clearCompare = useCallback(() => {
    setCompareSlugs([]);
    try {
      localStorage.removeItem("jsr_compare_pkgs");
    } catch {}
  }, []);

  const openAuthModal = useCallback((mode: "signin" | "signup") => {
    setAuthModalMode(mode);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalMode(null);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signout" }),
      });
    } catch {}
    setAuthUser(null);
  }, []);

  const t = useCallback((key: string) => translate(language, key), [language]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currency,
        setCurrency,
        theme,
        toggleTheme,
        wishlistPackages,
        wishlistDestinations,
        togglePackageWishlist,
        toggleDestinationWishlist,
        compareSlugs,
        toggleComparePackage,
        clearCompare,
        isChatOpen,
        setIsChatOpen,
        isCallbackOpen,
        setIsCallbackOpen,
        authUser,
        setAuthUser,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
