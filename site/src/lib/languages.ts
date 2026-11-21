/* GitHub's colours for the languages our repos use, so the dots look familiar. */
const COLORS: Record<string, string> = {
  Python: "#3572A5",
  TypeScript: "#3178C6",
  JavaScript: "#D4B830",
  Go: "#00ADD8",
  Rust: "#B7410E",
  Vue: "#41B883",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Shell: "#89E051",
  Dockerfile: "#384D54",
  Dart: "#00B4AB",
  Java: "#B07219",
  "C#": "#178600",
};

export const languageColor = (name: string | null | undefined) => (name && COLORS[name]) || "#9A958B";

/* Languages as [name, percent], largest first, at most `limit`. */
export function languageShares(languages: Record<string, number>, limit = 4): [string, number][] {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  if (!total) return [];
  return Object.entries(languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, bytes]) => [name, Math.max(1, Math.round((bytes / total) * 100))]);
}
