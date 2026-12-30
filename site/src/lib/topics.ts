import type { PostSummary } from "./api";

/*
 * One main topic per article, so "Previous" and "Next" stay on the same subject. The dashboard has no
 * topic field and older posts have no tags, so the title decides first (top to bottom), then the tags
 * in their own order. Broad tags such as "devops" are on nearly every post, so they are not used. A post
 * that fits no topic gets no previous or next link.
 */
const TOPICS: { name: string; title: RegExp; tag?: RegExp }[] = [
  { name: "AI and machine learning", title: /\b(ai|ml|mlops|llms?|rag|machine learning|feature stores?)\b/i, tag: /^(ai|machine-learning|mlops)$/ },
  { name: "Software engineering", title: /\b(code review|documentation as code|decision records|technical debt|developer experience|monorepo)\b/i },
  { name: "Testing", title: /(?<!a\/b )\b(tests?|testing)\b/i, tag: /^testing$/ },
  { name: "Security", title: /\b(security|securing|secrets?|mtls|tls (?:handshake|certificates)|zero-trust|identity-aware|authentication|hardening|threat|anonymization|selinux|auditd|sbom|policy as code|dmarc|rootless)\b/i, tag: /^(security|zero-trust|appsecurity)$/ },
  { name: "Kubernetes and containers", title: /\b(kubernetes|docker|containers?|clusters?|service mesh|pods?|probes)\b/i, tag: /^(kubernetes|docker|containers|helm)$/ },
  { name: "Databases", title: /\b(databases?|postgresql|sqlite|sql|indexes|locking|schema changes|zero-downtime|change data capture|sharding)\b/i, tag: /^(database|postgresql)$/ },
  { name: "APIs and microservices", title: /\b(apis?|graphql|grpc|microservices?|rate limiting|webhooks|cors|event-driven|event sourcing|saga|outbox|message broker|dead letter)\b/i, tag: /^(api|api-gateway|microservices|distributedsystems)$/ },
  { name: "Linux and networking", title: /\b(linux|tcp|dns|http\/\d|networking|load balancers|strace|time synchronization)\b/i, tag: /^(linux|networking)$/ },
  { name: "Cloud and infrastructure", title: /\b(cloud|aws|ec2|finops|serverless|infrastructure|terraform|multi-region)\b/i, tag: /^(cloud|aws|serverless|iac|infrastructure-as-code|cost|finops)$/ },
  { name: "Data engineering", title: /\b(data (governance|observability|contracts|streaming|serialization)|streaming)\b/i, tag: /^(data-engineering|data-governance|data-observability)$/ },
  { name: "Programming", title: /\b(python|rust|go|golang|java|javascript|typescript|c#|programming|assembly|web dev|web development|progressive web|mobile app|game dev|quantum|webassembly|node\.js)(?!\w)/i, tag: /^(python|rust|go|javascript|nodejs|programming-languages|web-development|webassembly)$/ },
  { name: "Reliability and monitoring", title: /\b(reliability|resilien\w+|incident|runbooks|alert|post-mortems|disaster|tracing|opentelemetry|observability|logging|slos?|chaos)\b/i, tag: /^(reliability|monitoring|observability|incident-response|performance|debugging)$/ },
  { name: "DevOps and delivery", title: /\b(devops|ci\/cd|gitops|git|deployments?|feature flags?|canary|dora)\b/i, tag: /^(ci-cd|git|feature-flags|gitops)$/ },
];

export function topicOf(post: Pick<PostSummary, "title" | "tags">): string | null {
  const byTitle = TOPICS.find((t) => t.title.test(post.title));
  if (byTitle) return byTitle.name;
  for (const tag of post.tags) {
    const byTag = TOPICS.find((t) => t.tag?.test(tag.toLowerCase()));
    if (byTag) return byTag.name;
  }
  return null;
}

export interface TopicNeighbours {
  topic: string | null;
  previous: PostSummary | null; // the one published just before, same topic
  next: PostSummary | null; // the one published just after, same topic
}

export function topicNeighbours(all: PostSummary[], current: PostSummary): TopicNeighbours {
  const topic = topicOf(current);
  if (!topic) return { topic, previous: null, next: null };
  const series = all
    .filter((p) => topicOf(p) === topic)
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt) || a.id - b.id);
  const at = series.findIndex((p) => p.slug === current.slug);
  if (at < 0) return { topic, previous: null, next: null };
  return { topic, previous: series[at - 1] ?? null, next: series[at + 1] ?? null };
}
