import { getPosts } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 300;

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* /feed.xml: RSS 2.0 of the 50 newest posts (the old WordPress /feed redirects here). */
export async function GET() {
  const posts = (await getPosts()).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 50);
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/blog/${p.slug}`;
      return `    <item>
      <title>${escape(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <dc:creator>${escape(p.authorName || "IFLEON")}</dc:creator>
${p.tags.map((t) => `      <category>${escape(t)}</category>`).join("\n")}
      <description>${escape(p.excerpt ?? "")}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>IFLEON Blog</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Practical guides and deep dives on AI, DevOps, cloud and security from the IFLEON engineering team.</description>
    <language>en-IN</language>
    ${posts[0] ? `<lastBuildDate>${new Date(posts[0].publishedAt).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
