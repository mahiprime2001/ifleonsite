import { getProject } from "@/lib/content";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "IFLEON project";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/* A project's share card: its name, category, language and stars. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = await getProject((await params).slug);
  const g = project?.github;
  const footer = [g?.language, g && g.stars > 0 ? `★ ${g.stars}` : null, g ? "Open source on GitHub" : null].filter(Boolean).join("  ·  ");
  return ogCard({
    eyebrow: project?.category ?? "Project",
    title: project ? `${project.title}${project.summary ? `: ${project.summary}` : ""}`.slice(0, 120) : "Projects",
    footer: footer || undefined,
  });
}
