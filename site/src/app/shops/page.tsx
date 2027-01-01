import type { Metadata } from "next";
import { SHOP_FAQS } from "@/data/shops";
import { jsonLd, ORGANIZATION, PAGES, pageMetadata, SITE_URL } from "@/lib/seo";
import ShopsPage from "@/views/ShopsPage";

export const metadata: Metadata = pageMetadata("/shops");

const DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: "Billing, stock and staff apps for shops",
      description: PAGES["/shops"].description,
      url: `${SITE_URL}/shops`,
      areaServed: "IN",
      provider: ORGANIZATION,
    },
    {
      "@type": "FAQPage",
      mainEntity: SHOP_FAQS.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(DATA)} />
      <ShopsPage />
    </>
  );
}
