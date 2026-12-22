import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getSitePages } from "@/lib/content";
import ServicesPage from "@/views/ServicesPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/services");

export default async function Page() {
  const pages = await getSitePages();
  return <ServicesPage texts={pages?.services ?? null} />;
}
