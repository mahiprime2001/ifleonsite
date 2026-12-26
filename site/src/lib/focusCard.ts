/*
 * After a form card changes its content (next question, "sent"): put the focus on its new heading, and
 * bring the card's top back into view if the visitor had scrolled past it. The card needs data-card
 * and a scroll margin that clears the header.
 */
export function focusCard(heading: HTMLElement | null) {
  if (!heading) return;
  heading.focus({ preventScroll: true });
  if (heading.getBoundingClientRect().top < 110) heading.closest("[data-card]")?.scrollIntoView({ block: "start" });
}
