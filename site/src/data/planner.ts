/* The project planner's questions (views/PlannerPage.tsx). No prices anywhere: a quote comes after the call. */

export type PlanAnswers = Record<string, string[]>;

export type PlanQuestion = {
  id: string;
  title: string;
  /* Its name in the summary. */
  label: string;
  many?: boolean;
  options: { label: string; hint?: string }[];
};

export const PLAN_QUESTIONS: PlanQuestion[] = [
  {
    id: "for",
    title: "Who is it for?",
    label: "For",
    options: [
      { label: "My business", hint: "Something customers or your team will use" },
      { label: "A new startup", hint: "A first product to launch" },
      { label: "Just me", hint: "A personal project, website or tech help" },
      { label: "A school or non-profit" },
    ],
  },
  {
    id: "need",
    title: "What do you need?",
    label: "Needs",
    many: true,
    options: [
      { label: "Website or web app" },
      { label: "Mobile app" },
      { label: "AI assistant or automation", hint: "Chatbots, voice, less manual work" },
      { label: "Cloud or DevOps", hint: "Hosting, deployments, reliability" },
      { label: "Security", hint: "Checks, fixes, protection" },
      { label: "Fixing an existing system" },
      { label: "I'm not sure yet", hint: "That's fine, we'll work it out together" },
    ],
  },
  {
    id: "stage",
    title: "Where does it stand today?",
    label: "Today",
    options: [
      { label: "Just an idea" },
      { label: "I know what I want", hint: "Notes, sketches or requirements are ready" },
      { label: "It's running, but should be better" },
      { label: "Something is broken" },
    ],
  },
  {
    id: "size",
    title: "How big does it feel?",
    label: "Size",
    options: [
      { label: "Small", hint: "One clear job" },
      { label: "Medium", hint: "A complete first version" },
      { label: "Large", hint: "Several parts or teams involved" },
      { label: "Hard to say" },
    ],
  },
  {
    id: "when",
    title: "When do you need it?",
    label: "Timeline",
    options: [{ label: "As soon as possible" }, { label: "In 1 to 3 months" }, { label: "In 3 to 6 months" }, { label: "Just exploring" }],
  },
];

/* A sensible first step, from where the project stands today. */
export const FIRST_STEP: Record<string, string> = {
  "Just an idea": "A free call to turn the idea into a short, clear list of what to build first.",
  "I know what I want": "Send us your notes or sketches, and we'll go through them with you on a free call.",
  "It's running, but should be better": "A free call where you show us how it works today and what slows you down.",
  "Something is broken": "Tell us what broke and when. We'll look at the cause before suggesting any fix.",
};

export function planText(answers: PlanAnswers, note = "") {
  const lines = PLAN_QUESTIONS.filter((q) => answers[q.id]?.length).map((q) => `${q.label}: ${answers[q.id].join(", ")}`);
  return ["Project plan from ifleon.com/plan", lines.join("\n"), note.trim()].filter(Boolean).join("\n\n");
}
