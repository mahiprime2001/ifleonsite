import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import ProjectsPage from "@/views/ProjectsPage";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/projects");

export default async function Page() {
  return <ProjectsPage projects={await getProjects()} />;
}
