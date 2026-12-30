import type { Metadata } from "next";
import { ASSISTANT_FAQS } from "@/data/assistants";
import { jsonLd, ORGANIZATION, PAGES, pageMetadata, SITE_URL } from "@/lib/seo";
import AssistantsPage from "@/views/AssistantsPage";

export const metadata: Metadata = pageMetadata("/ai-assistants");

const DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: "AI assistants for websites and phone lines",
      description: PAGES["/ai-assistants"].description,
      url: `${SITE_URL}/ai-assistants`,
      areaServed: "IN",
      provider: ORGANIZATION,
    },
    {
      "@type": "FAQPage",
      mainEntity: ASSISTANT_FAQS.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(DATA)} />
      <AssistantsPage />
    </>
  );
}
