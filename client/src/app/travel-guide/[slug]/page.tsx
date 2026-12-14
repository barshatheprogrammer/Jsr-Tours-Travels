import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import { SEED_BLOG_POSTS } from "@/data/seed-data";

export async function generateStaticParams() {
  return SEED_BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = SEED_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = SEED_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const related = SEED_BLOG_POSTS.filter((p) => p.slug !== post.slug);

  return (
    <>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Link
          href="/travel-guide"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Travel Guide
        </Link>

        <div className="space-y-3">
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            {post.category}
          </span>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {post.authorName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTimeMinutes} min read
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.publishedAt).toLocaleDateString("en-IN")}
            </span>
          </div>
        </div>

        <div className="relative h-64 sm:h-96 rounded-3xl overflow-hidden">
          <Image src={post.coverImage} alt={post.title} fill priority sizes="90vw" className="object-cover" />
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none whitespace-pre-line text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {post.content}
        </div>

        {related.length > 0 && (
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-bold text-lg">Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/travel-guide/${r.slug}`}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-emerald-500 transition-colors"
                >
                  <p className="text-xs text-emerald-600 font-semibold">{r.category}</p>
                  <p className="font-bold text-sm mt-1">{r.title}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
      <NewsletterSection />
    </>
  );
}
