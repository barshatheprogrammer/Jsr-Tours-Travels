"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  CalendarCheck,
  MessageCircle,
  Phone,
  PhoneCall,
  Send,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { CallbackModal } from "@/components/support/callback-modal";
import { BUSINESS_INFO, buildWhatsAppUrl } from "@/lib/business-config";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  handoffUrl?: string;
}

export function FloatingSupportWidgets() {
  const { isChatOpen, setIsChatOpen, setIsCallbackOpen, t } = useApp();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Namaste! I am JSR's 24/7 Automated Travel Assistant. Ask me about destinations, tour packages, car rentals, booking steps, or request a human agent on WhatsApp.",
      handoffUrl: buildWhatsAppUrl(
        "Hello JSR Tours and Travels! I would like to speak with a travel consultant."
      ),
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.reply ||
            `Please contact our team directly on WhatsApp (${BUSINESS_INFO.phoneDisplay}) for personalised assistance.`,
          handoffUrl: data.handoffWhatsappUrl,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Automated service is temporarily unreachable. Please call or WhatsApp ${BUSINESS_INFO.phoneDisplay}.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <CallbackModal />

      {/* Desktop & Mobile Floating Support Buttons (positioned cleanly above mobile sticky bar) */}
      <div className="fixed left-3 right-3 sm:left-auto sm:right-4 bottom-20 md:bottom-6 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
        {/* Chat Panel */}
        {isChatOpen && (
          <div className="pointer-events-auto w-full sm:w-[370px] rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden mb-1">
            <div className="bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">JSR Support Assistant</p>
                  <p className="text-[11px] text-emerald-300">24/7 Automated FAQ • Human via WhatsApp</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Close chat"
                className="p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-72 overflow-y-auto p-3.5 space-y-3 bg-slate-50 dark:bg-slate-950/60 text-xs">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={
                      m.role === "user"
                        ? "bg-[#0F172A] text-white rounded-2xl rounded-br-sm px-3.5 py-2.5 max-w-[85%]"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-bl-sm px-3.5 py-2.5 max-w-[90%] shadow-xs"
                    }
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                    {m.handoffUrl && (
                      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-2">
                        <a
                          href={m.handoffUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-semibold text-emerald-600 hover:underline"
                        >
                          Talk to Human on WhatsApp →
                        </a>
                        <button
                          type="button"
                          onClick={() => setIsCallbackOpen(true)}
                          className="text-[11px] font-semibold text-sky-600 hover:underline cursor-pointer"
                        >
                          Request Callback
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {sending && <p className="text-slate-400 italic">Thinking...</p>}
            </div>

            <form onSubmit={sendMessage} className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about packages, cab rental, permits..."
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Quick Floating Actions (Desktop mostly; Mobile uses sticky bar + chat toggle) */}
        <button
          type="button"
          onClick={() => setIsCallbackOpen(true)}
          title="Request a Call Back"
          className="pointer-events-auto hidden md:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 shadow-lg hover:scale-105 transition-transform text-xs font-semibold cursor-pointer"
        >
          <PhoneCall className="w-4 h-4 text-sky-500" />
          <span>{t("support.callback")}</span>
        </button>

        <div className="pointer-events-auto hidden md:flex items-center gap-2">
          <a
            href={BUSINESS_INFO.phoneHref}
            aria-label="Call JSR Tours and Travels"
            className="inline-flex w-11 h-11 rounded-full bg-[#0EA5E9] hover:bg-sky-600 text-white items-center justify-center shadow-lg hover:scale-105 transition-transform"
          >
            <Phone className="w-5 h-5" />
          </a>

          <a
            href={buildWhatsAppUrl("Hello JSR Tours and Travels! I would like to enquire about a trip.")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#059669] hover:bg-emerald-700 text-white shadow-lg hover:scale-105 transition-transform text-xs font-bold"
          >
            <MessageCircle className="w-4.5 h-4.5" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setIsChatOpen(!isChatOpen)}
            aria-label="Toggle 24/7 AI Travel Assistant"
            className="w-12 h-12 rounded-full bg-[#0F172A] hover:bg-slate-800 text-amber-400 border-2 border-amber-400/70 shadow-xl flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
          >
            {isChatOpen ? <X className="w-5 h-5" /> : <Bot className="w-5.5 h-5.5" />}
          </button>
        </div>
      </div>

      {/* Mobile-Only Fixed Bottom Sticky Action Bar (Section 30) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold">
          <a
            href={BUSINESS_INFO.phoneHref}
            className="flex flex-col items-center justify-center py-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Phone className="w-4 h-4 text-sky-600 mb-0.5" />
            <span>{t("support.callNow")}</span>
          </a>
          <a
            href={buildWhatsAppUrl("Hello JSR Tours and Travels! I have a travel enquiry.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center py-1 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
          >
            <MessageCircle className="w-4 h-4 mb-0.5" />
            <span>{t("support.whatsapp")}</span>
          </a>
          <Link
            href="/book-now"
            className="flex flex-col items-center justify-center py-1 rounded-lg bg-amber-400 text-slate-950 font-bold shadow-xs"
          >
            <CalendarCheck className="w-4 h-4 mb-0.5" />
            <span>{t("nav.bookNow")}</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="flex flex-col items-center justify-center py-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Bot className="w-4 h-4 text-amber-500 mb-0.5" />
            <span>{t("support.aiAssistant")}</span>
          </button>
        </div>
      </div>
    </>
  );
}
