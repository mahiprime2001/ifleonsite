import type { Metadata } from "next";

/* Titles, descriptions and structured data for the public site. */

export const SITE_URL = "https://ifleon.com";
export const DEFAULT_IMAGE = `${SITE_URL}/logo.png`;

export const ORGANIZATION = {
  "@type": "Organization",
  name: "IFLEON",
  url: `${SITE_URL}/`,
  logo: DEFAULT_IMAGE,
  email: "info@ifleon.com",
  address: { "@type": "PostalAddress", addressLocality: "Nellore", addressRegion: "Andhra Pradesh", addressCountry: "IN" },
} as const;

export type PageInfo = { title: string; description: string; changeFrequency?: "daily" | "monthly" | "yearly"; priority?: number };

export const PAGES = {
  "/": {
    title: "IFLEON - Infinite Logical Elements of Network | AI, DevOps & IT Consulting",
    description:
      "IFLEON delivers innovative AI, DevOps, and IT consulting solutions including cloud migration, cybersecurity, digital transformation, and tech support across India.",
    priority: 1,
  },
  "/services": {
    title: "Services — AI, DevOps, Cloud & Cybersecurity | IFLEON",
    description:
      "End-to-end AI, DevOps, cloud, and cybersecurity work for businesses and individuals — what we build, deploy and maintain.",
  },
  "/ai-assistants": {
    title: "AI Assistants for Your Website and Phone | IFLEON",
    description:
      "AI assistants that answer your customers by chat, voice or phone in English, Telugu and Hindi, take requests and pass them to your team. Try ours now.",
    priority: 0.9,
  },
  "/shops": {
    title: "Billing, Stock and Staff Apps for Shops | IFLEON",
    description:
      "Billing that works without internet, stock, attendance and a daily view on your phone, built around your shop by IFLEON in Nellore. Try a sample counter.",
    priority: 0.9,
  },
  "/pricing": {
    title: "Starting Prices: Websites, AI Assistants, Shop Apps | IFLEON",
    description:
      "What websites, AI assistants and shop billing apps start from at IFLEON, and what each extra adds. The final price comes in writing before work starts.",
  },
  "/case-studies": {
    title: "Case Studies | IFLEON",
    description: "Short write-ups of IFLEON client work and our own products: the problem, what we did and what it led to.",
  },
  "/case-studies/aria": {
    title: "Aria: How We Gave Our Website a Front Desk | IFLEON",
    description:
      "How IFLEON built Aria, the AI assistant that answers visitors in English, Telugu and Hindi and arranges calls: her rules, what went wrong and what we fixed.",
    priority: 0.8,
  },
  "/case-studies/siri": {
    title: "Siri Arts Jewellery: Shop Billing That Works Offline | IFLEON",
    description:
      "How IFLEON builds the billing, stock, attendance and owner apps that Siri Arts Jewellery runs its shops on, even when the internet or the power goes.",
    priority: 0.8,
  },
  "/portfolio": {
    title: "Portfolio | IFLEON",
    description:
      "Client work by IFLEON in DevOps automation, custom business software and smart home setups.",
  },
  "/projects": {
    title: "Projects — Open Source & Products | IFLEON",
    description:
      "Software IFLEON has built and published: AI toolkits, developer tools, web services and products, most of them open source on GitHub.",
  },
  "/tech-stack": {
    title: "Tech Stack | IFLEON",
    description: "The platforms, languages, and tooling IFLEON uses to build secure, scalable, and future-ready solutions.",
  },
  "/team": {
    title: "Our Team | IFLEON",
    description: "Founder-led, hands-on engineers committed to building practical technology that businesses can trust.",
  },
  "/faq": {
    title: "FAQ | IFLEON",
    description:
      "Everything you need to know about working with IFLEON — engagement models, pricing, integrations, and how we get started.",
  },
  "/chat": {
    title: "Chat with Aria — IFLEON's AI Front Desk | IFLEON",
    description:
      "Talk to Aria, IFLEON's friendly AI receptionist, by text or voice in English, Telugu or Hindi: ask about services, pricing or your project.",
  },
  "/book": {
    title: "Book a Free Call | IFLEON",
    description: "Pick a time for a free 30-minute call with an IFLEON engineer about your AI, DevOps, cloud, security or software project.",
  },
  "/plan": {
    title: "Project Planner — Five Quick Questions | IFLEON",
    description: "Answer five quick questions about your project and get a short summary to send to IFLEON or bring to a free call.",
  },
  "/privacy": {
    title: "Privacy Policy | IFLEON",
    description: "What personal data IFLEON collects on ifleon.com and in the Aria chat, why, who processes it, how long it's kept and your rights.",
    changeFrequency: "yearly",
    priority: 0.3,
  },
  "/terms": {
    title: "Terms of Use | IFLEON",
    description: "The terms for using ifleon.com, chatting with Aria and downloading software from IFLEON's project pages.",
    changeFrequency: "yearly",
    priority: 0.3,
  },
  "/blog": {
    title: "Tech Blog | IFLEON — AI, DevOps & Cloud Engineering",
    description:
      "Technical deep dives and practical guides on AI, DevOps, cloud and security from the IFLEON engineering team.",
    changeFrequency: "daily",
    priority: 0.9,
  },
} satisfies Record<string, PageInfo>;

export type PagePath = keyof typeof PAGES;

/* Metadata for one of the fixed pages above (title is absolute: it already carries the brand). */
export function pageMetadata(path: PagePath): Metadata {
  const { title, description } = PAGES[path];
  return {
    title: { absolute: title },
    description,
    // Pages replace the layout's `alternates`, so the RSS link is repeated here.
    alternates: { canonical: path, types: { "application/rss+xml": [{ url: "/feed.xml", title: "IFLEON Blog" }] } },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { title, description },
  };
}

/* JSON for <script type="application/ld+json">, safe against "</script>" inside the data. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
