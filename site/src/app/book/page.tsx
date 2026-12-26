import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import BookPage from "@/views/BookPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/book");

export default function Page() {
  return <BookPage />;
}
