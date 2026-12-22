import type { Service } from "./services";

/*
 * Text of the Services, Pricing and FAQ pages that can be edited on the dashboard (Website → Pages).
 * The site asks the dashboard for it (lib/content.ts getSitePages); what is written here is the
 * built-in text, used until something is saved there and whenever the dashboard can't be reached.
 */

export type Plan = { title: string; subtitle: string; description: string; points: string[]; featured?: boolean };
export type Step = { title: string; text: string };
export type Faq = { question: string; answer: string };
/* A service's wording. Icon, colour and group stay as in data/services.ts; hidden ones are left out. */
export type ServiceText = Pick<
  Service,
  "id" | "title" | "tagline" | "description" | "features" | "technologies" | "useCases" | "realWorld" | "deliverables"
> & { hidden?: boolean };

export type SitePages = { services: ServiceText[]; plans: Plan[]; steps: Step[]; faqs: Faq[] };

export const DEFAULT_PLANS: Plan[] = [
  {
    title: "Project-based",
    subtitle: "Fixed scope and timeline",
    description: "Best for clearly defined work like automation setups, cloud migrations or AI integrations.",
    points: ["Clear scope and deliverables", "Defined timeline", "One-time cost", "Documentation included"],
  },
  {
    title: "Hourly consulting",
    subtitle: "Flexible and advisory",
    description: "Ideal for audits, architecture guidance, DevOps reviews or short-term expert help.",
    points: ["Pay only for time used", "Flexible engagement", "Expert-level guidance", "Fast turnaround"],
  },
  {
    title: "Monthly retainer",
    subtitle: "Ongoing support and improvements",
    description: "For startups and teams that need continuous DevOps, cloud or AI support.",
    points: ["Priority support", "Continuous optimisation", "Predictable monthly cost", "Long-term partnership"],
    featured: true,
  },
  {
    title: "Support & maintenance",
    subtitle: "Stability and peace of mind",
    description: "For existing systems that need monitoring, security updates and operational support.",
    points: ["Monitoring and maintenance", "Security updates", "Incident support", "Performance optimisation"],
  },
];

export const DEFAULT_STEPS: Step[] = [
  { title: "Free consultation", text: "We understand the goal, the constraints and what already exists." },
  { title: "Written estimate", text: "Scope, timeline and cost in writing, before any work starts." },
  { title: "Pick the model", text: "Project, hourly, retainer or support, whichever fits the work." },
];

export const DEFAULT_FAQS: Faq[] = [
  {
    question: "What type of clients do you work with?",
    answer: "Startups, small and mid-sized businesses, and individuals who value quality, security and technology that scales.",
  },
  {
    question: "Do you offer one-time projects or long-term support?",
    answer: "Both. We handle one-time implementations as well as long-term consulting, maintenance and optimisation.",
  },
  {
    question: "How do you price your services?",
    answer: "Pricing depends on scope, complexity and timeline. After the initial consultation you get a clear, written estimate.",
  },
  {
    question: "Do you work with remote clients?",
    answer: "Yes. We work with clients across India and collaborate remotely with structured communication and regular updates.",
  },
  {
    question: "Can you integrate with existing systems?",
    answer: "Yes. We regularly work with existing infrastructure, legacy systems and third-party tools to extend and scale what is already there.",
  },
  {
    question: "How do we get started?",
    answer: "Send us a message through the contact form. We set up a free consultation to understand your needs and recommend next steps.",
  },
];

/* The built-in services with the dashboard's wording applied; hidden ones dropped. Unknown ids are ignored. */
export function applyServiceText(list: Service[], texts?: ServiceText[] | null): Service[] {
  if (!texts?.length) return list;
  const byId = new Map(texts.map((t) => [t.id, t]));
  return list.flatMap((service) => {
    const text = byId.get(service.id);
    if (!text) return [service];
    if (text.hidden) return [];
    const { title, tagline, description, features, technologies, useCases, realWorld, deliverables } = text;
    return [{ ...service, title, tagline, description, features, technologies, useCases, realWorld, deliverables }];
  });
}
