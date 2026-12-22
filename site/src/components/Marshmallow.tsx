import { useId } from "react";

/*
 * The chat's character (ChatWidget.tsx): a soft marshmallow with a little headset, the front desk.
 * Her mood follows the chat:
 *   wave  — says hello when the page opens and when the chat opens
 *   look  — looks down at the text box while the visitor types
 *   think — eyes up, hand on chin, thought bubbles: waiting for the AI
 *   type  — tapping away while her reply appears
 *   listen — head tilted, hand to her ear, sound waves: the visitor is talking (voice mode)
 *   talk  — mouth moving, a little bounce and a hand gesturing: she's speaking her reply aloud
 *   happy — ^ ^ eyes, a big smile, a hop and floating hearts (tapped, or a reply just finished)
 *   sleep — eyes shut and floating z's, when the /chat page has been left alone for a while
 *   idle  — breathes and blinks
 * Animations live in globals.css (.mm-*); visitors who prefer less motion see her still. Decorative:
 * the surrounding button or text says what's going on, so the drawing is hidden from screen readers.
 */
export type Mood = "idle" | "wave" | "look" | "think" | "type" | "listen" | "talk" | "happy" | "sleep";

const MOUTH: Record<Mood, React.ReactNode> = {
  idle: <path d="M36.5 43.5q3.5 3 7 0" fill="none" stroke="#7A4A36" strokeWidth="1.6" strokeLinecap="round" />,
  wave: <path d="M35 42.5q5 6 10 0z" fill="#7A4A36" stroke="#7A4A36" strokeWidth="1" strokeLinejoin="round" />,
  look: <path d="M37.5 44.5q2.5 2 5 0" fill="none" stroke="#7A4A36" strokeWidth="1.6" strokeLinecap="round" />,
  think: <path d="M37 44.5q1.5-1.2 3 0t3 0" fill="none" stroke="#7A4A36" strokeWidth="1.5" strokeLinecap="round" />,
  type: <path d="M36 43q4 4 8 0" fill="none" stroke="#7A4A36" strokeWidth="1.6" strokeLinecap="round" />,
  listen: <path d="M37.5 44q2.5 1.6 5 0" fill="none" stroke="#7A4A36" strokeWidth="1.6" strokeLinecap="round" />,
  talk: <ellipse className="mm-talk" cx="40" cy="44.2" rx="3.2" ry="2.4" fill="#7A4A36" />,
  happy: <path d="M34.5 42q5.5 7 11 0z" fill="#7A4A36" stroke="#7A4A36" strokeWidth="1" strokeLinejoin="round" />,
  sleep: <ellipse cx="40" cy="44.5" rx="1.4" ry="1.1" fill="#7A4A36" />,
};

/* Closed eyes: ^ ^ when happy, — — when asleep. Other moods have open eyes. */
const CLOSED_EYES: Partial<Record<Mood, React.ReactNode>> = {
  happy: (
    <g fill="none" stroke="#2B2320" strokeWidth="1.8" strokeLinecap="round">
      <path d="M31 37q2.5-3.5 5 0" />
      <path d="M44 37q2.5-3.5 5 0" />
    </g>
  ),
  sleep: (
    <g fill="none" stroke="#2B2320" strokeWidth="1.6" strokeLinecap="round">
      <path d="M31 36.5q2.5 1.8 5 0" />
      <path d="M44 36.5q2.5 1.8 5 0" />
    </g>
  ),
};

export function Marshmallow({ size = 64, mood = "idle", still = false, className = "" }: { size?: number; mood?: Mood; still?: boolean; className?: string }) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden
      data-mood={mood}
      className={`mm ${still ? "mm-still" : ""} ${className}`}
      overflow="visible"
    >
      <defs>
        <linearGradient id={`mm-fill-${id}`} x1="0" y1="0" x2="0" y2="1">
          {/* a hint of toasting on top */}
          <stop offset="0" stopColor="#F6E7D2" />
          <stop offset="0.22" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#FBF6EE" />
        </linearGradient>
      </defs>

      <ellipse cx="40" cy="73" rx="19" ry="3" fill="#17583B" opacity="0.12" />

      <g className="mm-body">
        {/* the marshmallow */}
        <rect x="18" y="16" width="44" height="52" rx="19" fill={`url(#mm-fill-${id})`} stroke="#E7DDCF" strokeWidth="1.5" />
        <path d="M25 24q4-4 10-4.5" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />

        {/* headset: she works the front desk */}
        <path d="M19.5 33a20.5 20.5 0 0 1 41 0" fill="none" stroke="#17583B" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="15.5" y="30" width="5.5" height="9" rx="2.6" fill="#17583B" />
        <rect x="59" y="30" width="5.5" height="9" rx="2.6" fill="#17583B" />
        <path d="M18 38.5q1 7 9.5 8" fill="none" stroke="#17583B" strokeWidth="1.7" strokeLinecap="round" />
        <circle className="mm-mic" cx="28" cy="46.5" r="1.8" fill="#3E9B6E" />

        {/* face: the gaze moves with the mood, the eyes blink inside it */}
        <g className="mm-face">
          {CLOSED_EYES[mood] ?? (
            <g className="mm-gaze">
              <g className="mm-blink">
                <ellipse cx="33.5" cy="36" rx="2.3" ry="3" fill="#2B2320" />
                <ellipse cx="46.5" cy="36" rx="2.3" ry="3" fill="#2B2320" />
                <circle cx="34.3" cy="34.9" r="0.8" fill="#FFFFFF" />
                <circle cx="47.3" cy="34.9" r="0.8" fill="#FFFFFF" />
              </g>
            </g>
          )}
          {mood === "think" && <path d="M43.5 30.5q3-2 6 0" fill="none" stroke="#2B2320" strokeWidth="1.3" strokeLinecap="round" />}
          <ellipse cx="29" cy="42" rx="3" ry="1.8" fill="#F2A08C" opacity="0.5" />
          <ellipse cx="51" cy="42" rx="3" ry="1.8" fill="#F2A08C" opacity="0.5" />
          {MOUTH[mood]}
        </g>

        {/* arms, in front of her so a wave, a hand on the chin and typing all show */}
        <g className="mm-arm-l">
          <path d="M21 47l-8 11" stroke="#E2D6C5" strokeWidth="8" strokeLinecap="round" />
          <path d="M21 47l-8 11" stroke="#FFFDF8" strokeWidth="6" strokeLinecap="round" />
        </g>
        <g className="mm-arm-r">
          <path d="M59 47l8 11" stroke="#E2D6C5" strokeWidth="8" strokeLinecap="round" />
          <path d="M59 47l8 11" stroke="#FFFDF8" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>

      {/* sound reaching her ear while she listens */}
      {mood === "listen" && (
        <g className="mm-waves" fill="none" stroke="#3E9B6E" strokeWidth="1.6" strokeLinecap="round">
          <path d="M10 30q-3 4.5 0 9" />
          <path d="M5.5 27q-5 7.5 0 15" />
        </g>
      )}

      {/* hearts floating up when she's happy */}
      {mood === "happy" && (
        <g className="mm-hearts" fill="#F2A08C">
          <path d="M66 22c-1.6-2.4-5-1-3.6 1.6L66 27l3.6-3.4c1.4-2.6-2-4-3.6-1.6z" />
          <path d="M12 20c-1.2-1.8-3.8-.8-2.7 1.2L12 23.8l2.7-2.6c1.1-2-1.5-3-2.7-1.2z" />
        </g>
      )}

      {/* z z while she naps */}
      {mood === "sleep" && (
        <g className="mm-zzz" fill="#17583B" fontFamily="ui-sans-serif, system-ui" fontWeight="700">
          <text x="60" y="18" fontSize="9">z</text>
          <text x="67" y="9" fontSize="7">z</text>
        </g>
      )}

      {/* thought bubbles while thinking */}
      {mood === "think" && (
        <g className="mm-thought" fill="#FFFFFF" stroke="#E7DDCF" strokeWidth="1.2">
          <circle cx="64" cy="17" r="2" />
          <circle cx="69.5" cy="10.5" r="3" />
          <circle cx="76" cy="2.5" r="4.2" />
        </g>
      )}
    </svg>
  );
}
