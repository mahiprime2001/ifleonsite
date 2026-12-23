import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { TERMS } from "@/data/legal";
import LegalPage from "@/views/LegalPage";

export const metadata: Metadata = pageMetadata("/terms");

export default function Page() {
  return <LegalPage doc={TERMS} />;
}
