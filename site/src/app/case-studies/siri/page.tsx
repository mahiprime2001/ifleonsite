import type { Metadata } from "next";
import { DEFAULT_IMAGE, jsonLd, ORGANIZATION, PAGES, pageMetadata, SITE_URL } from "@/lib/seo";
import SiriStoryPage from "@/views/SiriStoryPage";

export const metadata: Metadata = pageMetadata("/case-studies/siri");

const DATA = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Siri Arts Jewellery: billing that keeps going when the internet does not",
  description: PAGES["/case-studies/siri"].description,
  image: [DEFAULT_IMAGE],
  datePublished: "2027-01-01",
  author: ORGANIZATION,
  publisher: ORGANIZATION,
  mainEntityOfPage: `${SITE_URL}/case-studies/siri`,
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(DATA)} />
      <SiriStoryPage />
    </>
  );
}
