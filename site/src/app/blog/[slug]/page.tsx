import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { PostSummary } from "@/lib/api";
import { getPost, getPosts } from "@/lib/content";
import { DEFAULT_IMAGE, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";
import { topicNeighbours } from "@/lib/topics";
import { BlogPost } from "@/views/BlogPost";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts

/* One fetch per request, shared by generateMetadata and the page. */
const loadPost = cache(getPost);

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  if (!post) return { title: "Post not found | IFLEON Blog", robots: { index: false, follow: true } };

  const title = `${post.seoTitle} | IFLEON Blog`;
  const description = post.seoDescription || post.excerpt;
  const image = post.coverImageUrl || DEFAULT_IMAGE;
  return {
    title: { absolute: title },
    description,
    keywords: post.tags,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.slug}`,
      images: [image],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
    },
    // Without a cover, X falls back to the generated share card (opengraph-image.tsx).
    twitter: { card: "summary_large_image", title, description, ...(post.coverImageUrl ? { images: [post.coverImageUrl] } : {}) },
  };
}

/* Three other posts to read next: most shared tags first, newest as the tie-break and the fallback. */
function relatedPosts(all: PostSummary[], current: { slug: string; tags: string[] }) {
  const tags = new Set(current.tags.map((t) => t.toLowerCase()));
  return all
    .filter((p) => p.slug !== current.slug)
    .map((p) => ({ post: p, score: p.tags.filter((t) => tags.has(t.toLowerCase())).length }))
    .sort((a, b) => b.score - a.score || b.post.publishedAt.localeCompare(a.post.publishedAt))
    .slice(0, 3)
    .map((r) => r.post);
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await loadPost((await params).slug);
  if (!post) notFound();
  const all = await getPosts();
  const neighbours = topicNeighbours(all, post);
  // The previous and next articles have their own links, so "Keep reading" shows other ones.
  const linked = [neighbours.previous?.slug, neighbours.next?.slug];
  const related = relatedPosts(all.filter((p) => !linked.includes(p.slug)), post);

  const url = `${SITE_URL}/blog/${post.slug}`;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title.slice(0, 110),
          description: post.seoDescription || post.excerpt,
          image: [post.coverImageUrl || DEFAULT_IMAGE],
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author: { "@type": "Organization", name: post.authorName || "IFLEON", url: `${SITE_URL}/` },
          publisher: ORGANIZATION,
          mainEntityOfPage: url,
          keywords: post.tags.join(", "),
        })}
      />
      <BlogPost post={post} related={related} neighbours={neighbours} />
    </>
  );
}
