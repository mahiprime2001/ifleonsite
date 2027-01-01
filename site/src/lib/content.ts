import type { Post, PostSummary, Project, ProjectSummary, Testimonial } from "./api";
import type { SitePages } from "../data/pages";

/*
 * Server-side reads from the dashboard's public API. Responses are cached for a minute (ISR), so a
 * newly published post shows up within ~60 seconds without rebuilding the site.
 *
 * API_INTERNAL_BASE (set in docker-compose) reaches the dashboard over the Docker network; builds and
 * local dev fall back to the public URL.
 */
export const API_BASE = (
  process.env.API_INTERNAL_BASE ||
  process.env.DASHBOARD_API_BASE ||
  "https://dashboard.ifleon.com/api/public"
).replace(/\/+$/, "");

/* The dashboard's own origin, for endpoints outside /api/public (the view counter). */
export const DASHBOARD_ORIGIN = API_BASE.replace(/\/api\/public$/, "");

export const REVALIDATE_SECONDS = 60;

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

async function get<T>(path: string, tags: string[]): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, { next: { revalidate: REVALIDATE_SECONDS, tags } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Dashboard API ${path} answered ${res.status}`);
  return (await res.json()) as T;
}

/*
 * If the dashboard is unreachable while the Docker image builds, pages are built empty instead of
 * failing the build; they fill in on the first revalidation.
 */
async function orEmptyDuringBuild<T>(load: () => Promise<T>, empty: T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (!isBuild) throw error;
    console.warn("[content] dashboard unreachable during build, rendering empty:", error);
    return empty;
  }
}

export type Brand = {
  /* Settings → Logo, as a full URL; null = the built-in mark. */
  logoUrl: string | null;
  /* Website → WhatsApp: digits with the country code; null = no WhatsApp button. */
  whatsapp: string | null;
};

let lastBrand: Brand = { logoUrl: null, whatsapp: null };

/* Set on the dashboard, used on every page. Never fails the page: if the dashboard is away, the last known values stay. */
export async function getBrand(): Promise<Brand> {
  try {
    const brand = await get<Partial<Brand>>("/brand", ["brand"]);
    lastBrand = {
      logoUrl: typeof brand?.logoUrl === "string" && /^https?:\/\//.test(brand.logoUrl) ? brand.logoUrl : null,
      whatsapp: typeof brand?.whatsapp === "string" && /^[1-9]\d{9,14}$/.test(brand.whatsapp) ? brand.whatsapp : null,
    };
  } catch {
    // keep the last known values
  }
  return lastBrand;
}

export function getPosts() {
  return orEmptyDuringBuild(async () => (await get<{ posts: PostSummary[] }>("/posts", ["posts"]))?.posts ?? [], []);
}

export async function getPost(slug: string) {
  return (await get<{ post: Post }>(`/posts/${encodeURIComponent(slug)}`, ["posts", `post:${slug}`]))?.post ?? null;
}

/* Projects from the dashboard. A dashboard without the endpoint yet (404) simply means no projects. */
export function getProjects() {
  return orEmptyDuringBuild(async () => (await get<{ projects: ProjectSummary[] }>("/projects", ["projects"]))?.projects ?? [], []);
}

export async function getProject(slug: string) {
  return (await get<{ project: Project }>(`/projects/${encodeURIComponent(slug)}`, ["projects", `project:${slug}`]))?.project ?? null;
}

/*
 * Like the posts: an error is thrown, not turned into "none". Next then keeps serving the last good page;
 * an empty list would be saved as the new page, and the reviews vanish whenever the dashboard restarts.
 */
export function getTestimonials() {
  return orEmptyDuringBuild(async () => {
    const saved = (await get<{ testimonials: SavedTestimonial[] }>("/testimonials", ["testimonials"]))?.testimonials ?? [];
    // People's names are dropped here, so they never reach the page. The dashboard's reviews keep the company in "role".
    return saved.map(({ id, quote, rating, company, role }): Testimonial => ({ id, quote, rating, client: company || role || "IFLEON client" }));
  }, []);
}

type SavedTestimonial = { id: number; role: string | null; company: string | null; quote: string; rating: number | null };

/*
 * The Services, Pricing and FAQ wording edited on the dashboard (Website → Pages). null when nothing
 * is saved there, or the dashboard can't be reached during a build: the pages then use their built-in
 * text. Later errors are thrown, so the last good page stays (see getTestimonials).
 */
export function getSitePages(): Promise<Partial<SitePages> | null> {
  return orEmptyDuringBuild(async () => (await get<{ pages: Partial<SitePages> | null }>("/pages", ["pages"]))?.pages ?? null, null);
}
