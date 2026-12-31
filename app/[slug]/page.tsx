import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingView } from "@/components/LandingView";
import { LANDINGS, findLanding } from "@/lib/pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANDINGS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = findLanding(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    alternates: { canonical: `/${page.slug}/` },
    openGraph: { title: page.title, description: page.description, url: `/${page.slug}/` },
  };
}

export default async function Landing({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = findLanding(slug);
  if (!page) notFound();
  return <LandingView page={page} />;
}
