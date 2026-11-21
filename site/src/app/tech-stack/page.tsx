import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { TOOLS } from "@/lib/techIcons";
import TechStackPage from "@/views/TechStackPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/tech-stack");

export default async function Page() {
  // How many of our public projects use each tool, from their GitHub languages, topics and tags.
  const projects = await getProjects().catch(() => []);
  const words = projects.map(
    (p) => new Set([...Object.keys(p.github?.languages ?? {}), ...(p.github?.topics ?? []), ...p.tags].map((w) => w.toLowerCase())),
  );
  const usage = Object.fromEntries(
    Object.entries(TOOLS).map(([name, tool]) => [name, words.filter((set) => tool.aliases.some((a) => set.has(a))).length]),
  );
  return <TechStackPage usage={usage} />;
}
