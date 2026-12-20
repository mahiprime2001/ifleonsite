/*
 * A short rise on every page change (Next.js re-mounts templates on navigation). CSS only, and it never
 * hides the page: content must be readable before any JavaScript has loaded (slow phones, far-away visitors).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-rise min-h-screen">{children}</div>;
}
