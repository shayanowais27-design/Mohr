import type { Metadata } from "next";
import { LandingView } from "@/components/LandingView";
import { HOME } from "@/lib/pages";

export const metadata: Metadata = {
  title: HOME.title,
  description: HOME.description,
  keywords: HOME.keywords,
  alternates: { canonical: "/" },
  openGraph: { title: HOME.title, description: HOME.description, url: "/" },
};

export default function Home() {
  return <LandingView page={HOME} />;
}
