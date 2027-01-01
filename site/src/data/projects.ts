/*
 * Client projects shown on /portfolio, the home page's "Selected work" and each /portfolio/<slug> page.
 * Only work we really did. Clients are described by type, never named, unless they agreed to it; no
 * percentages or other figures we can't show proof of.
 */
export type Project = {
  slug: string;
  title: string;
  category: string;
  /** The /services#<id> this kind of work falls under. */
  serviceId: string;
  client: string;
  duration: string;
  year: string;
  description: string;
  technologies: string[];
  results: string[];
};

export const projects: Project[] = [
  {
    slug: "devops-transformation",
    title: "Enterprise DevOps transformation",
    category: "DevOps & Automation",
    serviceId: "devops",
    client: "Healthcare technology startup",
    duration: "4 months",
    year: "2024",
    description: "Automated builds, tests and releases for a healthcare software team.",
    technologies: ["Jenkins", "Docker", "Kubernetes", "AWS", "Terraform"],
    results: ["Automated builds and releases", "Apps running in containers", "Infrastructure managed as code"],
  },
  {
    slug: "custom-erp",
    title: "Custom ERP system",
    category: "Custom Development",
    serviceId: "custom-development",
    client: "Local retail chain",
    duration: "8 months",
    year: "2023",
    description: "Custom ERP with mobile access, inventory management and integrated customer analytics.",
    technologies: ["Odoo", "Python", "React Native", "PostgreSQL"],
    results: ["Stock tracked in one system", "Access from mobile phones", "Customer analytics built in"],
  },
  {
    slug: "smart-home-iot",
    title: "IoT smart home integration",
    category: "IoT Solutions",
    serviceId: "smart-home",
    client: "Residential clients",
    duration: "2 months",
    year: "2024",
    description: "Home automation with voice control, security systems and energy management.",
    technologies: ["IoT devices", "Home Assistant", "Voice integration"],
    results: ["Voice-controlled homes", "Security systems connected", "Energy use managed in one place"],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug) ?? null;
