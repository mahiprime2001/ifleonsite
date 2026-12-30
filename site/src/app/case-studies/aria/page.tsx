import type { Metadata } from "next";
import { DEFAULT_IMAGE, jsonLd, ORGANIZATION, PAGES, pageMetadata, SITE_URL } from "@/lib/seo";
import AriaStoryPage from "@/views/AriaStoryPage";

export const metadata: Metadata = pageMetadata("/case-studies/aria");

const DATA = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Aria: how we gave our own website a front desk",
  description: PAGES["/case-studies/aria"].description,
  image: [DEFAULT_IMAGE],
  datePublished: "2026-12-30",
  author: ORGANIZATION,
  publisher: ORGANIZATION,
  mainEntityOfPage: `${SITE_URL}/case-studies/aria`,
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(DATA)} />
      <AriaStoryPage />
    </>
  );
}
