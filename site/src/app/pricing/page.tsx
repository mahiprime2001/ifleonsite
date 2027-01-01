import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getSitePages } from "@/lib/content";
import PricingPage from "@/views/PricingPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/pricing");

export default async function Page() {
  const pages = await getSitePages();
  return <PricingPage prices={pages?.prices} plans={pages?.plans?.length ? pages.plans : undefined} steps={pages?.steps?.length ? pages.steps : undefined} />;
}
