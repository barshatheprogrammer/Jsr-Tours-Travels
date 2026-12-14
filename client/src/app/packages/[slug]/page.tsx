import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageDetailClient } from "@/components/pages/package-detail-client";
import { SEED_PACKAGES } from "@/data/seed-data";

export async function generateStaticParams() {
  return SEED_PACKAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = SEED_PACKAGES.find((p) => p.slug === slug);
  if (!pkg) return { title: "Package Not Found" };
  return {
    title: `${pkg.title} (${pkg.durationLabel})`,
    description: pkg.shortSummary,
    openGraph: {
      title: `${pkg.title} | JSR Tours and Travels`,
      description: pkg.shortSummary,
      images: [{ url: pkg.heroImage }],
    },
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = SEED_PACKAGES.find((p) => p.slug === slug);
  if (!pkg) notFound();

  const related = SEED_PACKAGES.filter((p) => p.slug !== pkg.slug).slice(0, 3);
  return <PackageDetailClient pkg={pkg} related={related} />;
}
