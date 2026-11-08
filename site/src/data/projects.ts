/*
 * Client projects shown on /portfolio, the home page's "Selected work" and each /portfolio/<slug> page.
 * Facts only: everything here is what the client engagement delivered; nothing is padded per page.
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
    slug: "ai-customer-analytics",
    title: "AI-powered customer analytics platform",
    category: "AI & Machine Learning",
    serviceId: "ai-solutions",
    client: "Regional financial services",
    duration: "6 months",
    year: "2024",
    description: "ML platform for fraud detection and customer behaviour analysis.",
    technologies: ["Python", "TensorFlow", "AWS SageMaker", "React", "PostgreSQL"],
    results: ["40% improvement in fraud detection accuracy", "Reduced false positives by 35%", "1M+ transactions processed daily"],
  },
  {
    slug: "devops-transformation",
    title: "Enterprise DevOps transformation",
    category: "DevOps & Automation",
    serviceId: "devops",
    client: "Healthcare technology startup",
    duration: "4 months",
    year: "2024",
    description: "Complete CI/CD pipeline automation with zero-downtime releases.",
    technologies: ["Jenkins", "Docker", "Kubernetes", "AWS", "Terraform"],
    results: ["75% reduction in deployment time", "Zero-downtime deployments", "5x faster release cycles"],
  },
  {
    slug: "cloud-migration",
    title: "Cloud migration and optimisation",
    category: "Cloud Infrastructure",
    serviceId: "cloud-migration",
    client: "Manufacturing SMB",
    duration: "5 months",
    year: "2023",
    description: "Legacy on-premise systems moved to AWS and tuned for cost and performance.",
    technologies: ["AWS EC2", "S3", "Lambda", "CloudFormation", "RDS"],
    results: ["50% reduction in infrastructure costs", "99.9% uptime achieved", "3x performance improvement"],
  },
  {
    slug: "security-framework",
    title: "Enterprise security framework",
    category: "Cybersecurity",
    serviceId: "cybersecurity",
    client: "Educational institution",
    duration: "3 months",
    year: "2023",
    description: "Security framework with DPDP compliance, threat detection and incident response.",
    technologies: ["Linux hardening", "Security tools", "Monitoring", "Compliance"],
    results: ["100% DPDP compliance achieved", "Zero security incidents", "Real-time threat monitoring"],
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
    results: ["30% increase in operational efficiency", "Real-time inventory tracking", "Mobile field-team access"],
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
    results: ["15+ homes automated", "30% energy savings achieved", "Voice-controlled systems"],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug) ?? null;
