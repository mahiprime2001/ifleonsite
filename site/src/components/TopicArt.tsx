/*
 * A small line drawing for an article, picked from its topics (first tag that matches wins), so the
 * blog isn't a wall of identical text cards. Decorative only. Colours come from the parent's text
 * colour: `currentColor` for the lines, with one filled accent; --art-bg is the
 * colour behind it.
 */
const KINDS: [RegExp, Kind][] = [
  [/kubernetes|docker|container|helm|orchestrat/, "cluster"],
  [/database|postgres|mysql|sql|redis|data-|storage|migration/, "database"],
  [/security|compliance|auth|encrypt|privacy|zero-trust|secrets/, "shield"],
  [/^ai$|ai-|machine-learning|llm|rag|agents?$|nlp|prompt/, "network"],
  [/ci-?cd|git|deployment|release|devops|automation|pipeline/, "pipeline"],
  [/monitor|observab|reliab|performance|sre|debug|incident|cost|operations/, "pulse"],
  [/cloud|aws|azure|gcp|terraform|serverless|infrastructure|architecture/, "layers"],
  [/python|rust|typescript|javascript|golang|^go$|software|coding|programming|api|react|web/, "code"],
];
type Kind = "cluster" | "database" | "shield" | "network" | "pipeline" | "pulse" | "layers" | "code" | "rings";

function kindOf(tags: string[]): Kind {
  for (const tag of tags) for (const [pattern, kind] of KINDS) if (pattern.test(tag.toLowerCase())) return kind;
  return "rings";
}

const DRAWINGS: Record<Kind, React.ReactNode> = {
  cluster: (
    <>
      <path d="M60 14l22 13v26L60 66 38 53V27z" />
      <path d="M104 27l18 10.5v21L104 69 86 58.5v-21z" opacity=".5" />
      <path d="M16 27l18 10.5v21L16 69-2 58.5v-21z" opacity=".5" />
      <circle cx="60" cy="40" r="6" fill="currentColor" stroke="none" />
    </>
  ),
  database: (
    <>
      <ellipse cx="60" cy="18" rx="30" ry="9" />
      <path d="M30 18v44c0 5 13 9 30 9s30-4 30-9V18" />
      <path d="M30 33c0 5 13 9 30 9s30-4 30-9M30 48c0 5 13 9 30 9s30-4 30-9" opacity=".5" />
      <circle cx="80" cy="54" r="3" fill="currentColor" stroke="none" />
    </>
  ),
  shield: (
    <>
      <path d="M60 8l28 10v20c0 17-11 28-28 34C43 66 32 55 32 38V18z" />
      <path d="M60 18l18 6.5V38c0 11-7 18-18 22.5C49 56 42 49 42 38V24.5z" opacity=".45" />
      <path d="M51 38l6.5 6.5L70 32" strokeWidth="2.5" />
    </>
  ),
  network: (
    <>
      <path d="M24 20l36 20 36-24M24 60l36-20 36 22M24 20v40M96 16v46" opacity=".5" />
      <circle cx="24" cy="20" r="6" />
      <circle cx="24" cy="60" r="6" />
      <circle cx="96" cy="16" r="6" />
      <circle cx="96" cy="62" r="6" />
      <circle cx="60" cy="40" r="10" fill="currentColor" stroke="none" />
    </>
  ),
  pipeline: (
    <>
      <path d="M8 54h104M30 54c14 0 12-30 28-30h20c14 0 10 30 24 30" />
      <circle cx="20" cy="54" r="6" fill="currentColor" stroke="none" />
      <circle cx="68" cy="24" r="6" style={{ fill: "var(--art-bg, #fff)" }} />
      <circle cx="60" cy="54" r="6" style={{ fill: "var(--art-bg, #fff)" }} />
      <circle cx="104" cy="54" r="6" style={{ fill: "var(--art-bg, #fff)" }} />
    </>
  ),
  pulse: (
    <>
      <path d="M6 64h108M6 40h108M6 16h108" opacity=".25" />
      <path d="M6 48h24l8-22 12 38 12-48 10 32h8l6-10 6 10h22" />
      <circle cx="62" cy="16" r="4" fill="currentColor" stroke="none" />
    </>
  ),
  layers: (
    <>
      <path d="M60 8l40 17-40 17-40-17z" fill="currentColor" fillOpacity=".15" />
      <path d="M20 40l40 17 40-17" opacity=".7" />
      <path d="M20 54l40 17 40-17" opacity=".4" />
    </>
  ),
  code: (
    <>
      <rect x="16" y="10" width="88" height="60" rx="7" />
      <path d="M16 24h88" opacity=".5" />
      <path d="M42 38l-9 9 9 9M78 38l9 9-9 9M66 34L54 60" />
      <circle cx="25" cy="17" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  rings: (
    <>
      <circle cx="48" cy="40" r="26" />
      <circle cx="72" cy="40" r="26" opacity=".5" />
    </>
  ),
};

export function TopicArt({ tags, className = "" }: { tags: string[]; className?: string }) {
  return (
    <svg
      viewBox="-4 0 128 80"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {DRAWINGS[kindOf(tags)]}
    </svg>
  );
}
