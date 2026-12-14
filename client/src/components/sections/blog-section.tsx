import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEED_BLOG_POSTS } from "@/data/seed-data";

export function BlogSection() {
  return (
    <section id="travel-blog" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Travel Guide &amp; Tips
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
            Destination Guides &amp; Travel Stories
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Practical packing checklists, seasonal advice, and weekend escape ideas from Panagarh.
          </p>
        </div>
        <Link href="/travel-guide">
          <Button variant="outline">
            <BookOpen className="w-4 h-4" />
            All Travel Guides
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SEED_BLOG_POSTS.map((post) => (
          <article
            key={post.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
          >
            <div className="relative h-48">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F172A]/85 text-amber-300 text-[11px] font-semibold">
                {post.category}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTimeMinutes} min read
                </p>
                <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                  <Link href={`/travel-guide/${post.slug}`} className="hover:text-emerald-600">
                    {post.title}
                  </Link>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3">
                  {post.excerpt}
                </p>
              </div>
              <Link
                href={`/travel-guide/${post.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline"
              >
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
