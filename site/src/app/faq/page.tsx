import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getSitePages } from "@/lib/content";
import FAQPage from "@/views/FAQPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/faq");

export default async function Page() {
  const pages = await getSitePages();
  return <FAQPage faqs={pages?.faqs?.length ? pages.faqs : undefined} />;
}
