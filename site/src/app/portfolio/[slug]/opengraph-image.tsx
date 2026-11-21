import { getProject } from "@/data/projects";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "IFLEON case study";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/* A case study's share card: the project and its headline result. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  return ogCard({
    eyebrow: "Case study",
    title: project?.title ?? "Our work",
    footer: project ? `${project.client} · ${project.results[0]}` : undefined,
  });
}
