import { getPost } from "@/lib/content";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "IFLEON blog post";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/* A post's share card: its title and first topics. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  return ogCard({
    eyebrow: "IFLEON Blog",
    title: post?.title ?? "Notes from the engineering desk",
    footer: post?.tags.length ? post.tags.slice(0, 3).map((t) => `#${t}`).join("  ") : undefined,
  });
}
