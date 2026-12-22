import type { ProjectSummary } from "./api";

/* What a release file is for, from its name: "app-release.apk" → Android, "Setup-1.2.exe" → Windows. */
export function platformOf(fileName: string): string {
  const n = fileName.toLowerCase();
  if (/\.(apk|aab)$/.test(n) || n.includes("android")) return "Android";
  if (/\.ipa$/.test(n)) return "iPhone";
  if (/\.(exe|msi|msix|appx)$/.test(n) || /(windows|win64|win32|[-_.]win[-_.])/.test(n)) return "Windows";
  if (/\.(dmg|pkg)$/.test(n) || /(macos|darwin|[-_.]mac[-_.])/.test(n)) return "macOS";
  if (/\.(appimage|deb|rpm|snap|flatpak)$/.test(n) || n.includes("linux")) return "Linux";
  return "Download";
}

export function fileSize(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const hasDownloads = (p: ProjectSummary) => (p.release?.assets.length ?? 0) > 0;
