"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, MessageSquarePlus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReviewRecord } from "@/types/travel";

export function TestimonialsSection() {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [googleConfigured, setGoogleConfigured] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [destination, setDestination] = useState("");
  const [rating, setRating] = useState(5);
  const [travelDate, setTravelDate] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.reviews)) setReviews(d.reviews);
        setGoogleConfigured(Boolean(d.googleBusinessConfigured));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          destination,
          rating,
          travelDate,
          reviewText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Unable to submit review.");
      } else {
        setFeedback(data.message);
        setCustomerName("");
        setDestination("");
        setTravelDate("");
        setReviewText("");
        setShowForm(false);
      }
    } catch {
      setFeedback("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="py-16 sm:py-20 bg-slate-100/70 dark:bg-slate-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Verified Feedback Only
            </span>
            <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
              Customer Reviews &amp; Traveller Stories
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              We publish only genuine, admin-moderated customer reviews—never fabricated ratings or synthetic testimonials.
            </p>
          </div>
          <Button variant="emerald" onClick={() => setShowForm((s) => !s)}>
            <MessageSquarePlus className="w-4 h-4" />
            {showForm ? "Close Review Form" : "Share Your Travel Review"}
          </Button>
        </div>

        {feedback && (
          <div className="mb-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center gap-2.5 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm"
          >
            <h3 className="font-bold text-base">Submit a Customer Review</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Full Name *"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <input
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Destination Visited *"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                aria-label="Star rating"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Needs Improvement</option>
              </select>
              <input
                type="month"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                aria-label="Travel month"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Tell future travellers about your experience with JSR Tours and Travels..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <Button type="submit" variant="emerald" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit for Verification"}
            </Button>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              No verified customer reviews have been published yet.
            </p>
            <p className="text-xs text-slate-500 max-w-xl mx-auto">
              Reviews submitted through this form appear here after administrator verification.{" "}
              {!googleConfigured &&
                "Google Business Profile live review syncing activates once verified Place API credentials are configured."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  &ldquo;{rev.reviewText}&rdquo;
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <p className="font-bold text-slate-900 dark:text-white">{rev.customerName}</p>
                  <p className="text-slate-500">
                    {rev.destination}
                    {rev.travelDate ? ` • ${rev.travelDate}` : ""}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
