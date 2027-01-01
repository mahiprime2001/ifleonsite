import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Assistants } from "@/components/home/Assistants";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { Founder } from "@/components/home/Founder";
import { Journal } from "@/components/home/Journal";
import { Marquee } from "@/components/home/Marquee";
import { Numbers } from "@/components/home/Numbers";
import { Practice } from "@/components/home/Practice";
import { Process } from "@/components/home/Process";
import { Shops } from "@/components/home/Shops";
import { Voices } from "@/components/home/Voices";
import { Work } from "@/components/home/Work";
import { getPosts, getProjects, getTestimonials } from "@/lib/content";
import { jsonLd, ORGANIZATION, pageMetadata } from "@/lib/seo";

export const revalidate = 60; // seconds; keep in step with REVALIDATE_SECONDS in lib/content.ts
export const metadata: Metadata = pageMetadata("/");

export default async function HomePage() {
  // If any of these fails, Next keeps serving the last good page (lib/content.ts).
  const [testimonials, posts, projects] = await Promise.all([getTestimonials(), getPosts(), getProjects()]);
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", ...ORGANIZATION })} />
      <Hero />
      <Marquee />
      <Practice />
      <Assistants />
      <Process />
      <Work />
      <Shops />
      <FeaturedProjects projects={featured} />
      <Numbers articles={posts.length} projects={projects.length} />
      <Founder />
      <Voices testimonials={testimonials} />
      <Journal posts={posts.slice(0, 3)} />
      <Contact />
    </>
  );
}
