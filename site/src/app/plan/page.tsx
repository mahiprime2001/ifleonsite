import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PlannerPage from "@/views/PlannerPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/plan");

export default function Page() {
  return <PlannerPage />;
}
