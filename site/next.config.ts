import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (node server.js).
  output: "standalone",
  poweredByHeader: false,
  // This app lives inside the Vite site's repo; keep Next from picking up the parent's config files.
  turbopack: { root: path.join(__dirname) },
  // `npm run dev` only: let phones/laptops on the home network load the dev server (live reload).
  allowedDevOrigins: ["192.168.29.97", "192.168.*.*"],
  // A new id per build, so tabs open from an older deploy reload instead of breaking.
  deploymentId: process.env.NEXT_DEPLOYMENT_ID || `build-${Date.now().toString(36)}`,
  async redirects() {
    return [
      // WordPress's feed address, still in readers' subscriptions: send it to the RSS feed.
      { source: "/feed", destination: "/feed.xml", permanent: false },
      { source: "/feed/", destination: "/feed.xml", permanent: false },
      { source: "/wp-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/post-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/page-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap-blog.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap-pages.xml", destination: "/sitemap.xml", permanent: true },
      // Addresses people (and other sites) guess.
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-of-use", destination: "/terms", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: false },
      { source: "/about", destination: "/#about", permanent: false },
      { source: "/work", destination: "/portfolio", permanent: true },
      // Project pages taken down: work we have not done yet.
      { source: "/portfolio/:slug(ai-customer-analytics|cloud-migration|security-framework)", destination: "/portfolio", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Microphone: ifleon.com itself only, for voice chat with Aria (/chat).
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
