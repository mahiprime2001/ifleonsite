import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og";

export const alt = "IFLEON: software that keeps your business running";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/* The default share card for every page that doesn't make its own. */
export default function Image() {
  return ogCard({ eyebrow: "Nellore · India", title: "Software that keeps your business running." });
}
