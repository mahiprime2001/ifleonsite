import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PRIVACY } from "@/data/legal";
import LegalPage from "@/views/LegalPage";

export const metadata: Metadata = pageMetadata("/privacy");

export default function Page() {
  return <LegalPage doc={PRIVACY} />;
}
