/*
 * A short burst of confetti falling over the page, when a visitor picks a time for a call
 * (useAriaChat.ts). Plain DOM pieces animated by CSS (.confetti-piece in globals.css), removed after
 * a few seconds. Callers skip it for visitors who prefer less motion.
 */
const COLOURS = ["#E8634A", "#F5B83D", "#3E9B6E", "#3F8EF0", "#E85A9B", "#17583B"];
const PIECES = 70;

export function burstConfetti() {
  if (typeof document === "undefined") return;
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < PIECES; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 6;
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * (Math.random() < 0.5 ? 1 : 1.6)}px`;
    piece.style.background = COLOURS[i % COLOURS.length];
    piece.style.borderRadius = Math.random() < 0.3 ? "50%" : "2px";
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    piece.style.setProperty("--x", `${(Math.random() - 0.5) * 40}vw`);
    piece.style.setProperty("--r", `${(Math.random() - 0.5) * 1440}deg`);
    piece.style.setProperty("--d", `${1.8 + Math.random() * 1.2}s`);
    box.appendChild(piece);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}
