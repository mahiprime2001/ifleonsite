import { useId } from "react";

/*
 * Aria, the website's receptionist character (ChatWidget.tsx): a friendly face with a headset, in the
 * brand greens. She blinks, and can wave. Purely decorative: the button or heading around her says who
 * she is, so the drawing itself is hidden from screen readers.
 */
export function Aria({ size = 64, wave = false, className = "" }: { size?: number; wave?: boolean; className?: string }) {
  // Each drawing needs its own clip id: several Arias can be on the page at once.
  const clip = `aria-${useId().replace(/[^\w-]/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={className}>
      <defs>
        <clipPath id={clip}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="64" height="64" fill="#DCEFE3" />
        {/* shoulders, in the brand green */}
        <path d="M8 64c2-11 11-16 24-16s22 5 24 16z" fill="#17583B" />
        <path d="M27 48.5l5 6 5-6" fill="none" stroke="#DCEFE3" strokeWidth="2" strokeLinejoin="round" />
        {/* neck and face */}
        <rect x="28" y="40" width="8" height="9" rx="3" fill="#E9B98F" />
        <ellipse cx="32" cy="29" rx="14" ry="15" fill="#F2C9A0" />
        {/* hair */}
        <path d="M17.5 30c-1.5-11 5-18 14.5-18s16.5 6.5 14.5 18c-2-6-6-9.5-11-10.5-3 3-9 5-16 5-1 1.5-1.5 3.5-2 5.5z" fill="#2B2320" />
        <path d="M45.5 26c2.5 4 3 10 1 15-.5-4-1.5-7-3-9z" fill="#2B2320" />
        {/* eyes (blink), cheeks, smile */}
        <g className="aria-blink">
          <ellipse cx="26.5" cy="30" rx="1.9" ry="2.4" fill="#2B2320" />
          <ellipse cx="37.5" cy="30" rx="1.9" ry="2.4" fill="#2B2320" />
        </g>
        <circle cx="23" cy="35" r="2.4" fill="#E8907A" opacity="0.45" />
        <circle cx="41" cy="35" r="2.4" fill="#E8907A" opacity="0.45" />
        <path d="M27.5 36.5c2.5 2.6 6.5 2.6 9 0" fill="none" stroke="#8A4A32" strokeWidth="1.8" strokeLinecap="round" />
        {/* headset: band, ear pads, microphone */}
        <path d="M16.5 30a15.5 15.5 0 0 1 31 0" fill="none" stroke="#0E3B27" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="13.5" y="27" width="5.5" height="9" rx="2.6" fill="#0E3B27" />
        <rect x="45" y="27" width="5.5" height="9" rx="2.6" fill="#0E3B27" />
        <path d="M16.5 35.5c0 5 4 7.5 9 7.5" fill="none" stroke="#0E3B27" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="26.5" cy="43" r="1.9" fill="#3E9B6E" />
        {/* a waving hand */}
        {wave && (
          <g className="aria-wave">
            <path d="M50 64l2-11" stroke="#17583B" strokeWidth="6" strokeLinecap="round" />
            <circle cx="52.5" cy="50" r="4" fill="#F2C9A0" />
          </g>
        )}
      </g>
    </svg>
  );
}
