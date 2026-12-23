import { PageIntro } from "../components/PageIntro";
import { Link } from "@/lib/router";
import type { LegalDoc } from "../data/legal";

/* The Privacy Policy and Terms of Use: contents on the left (wide screens), sections on the right. */
export default function LegalPage({ doc }: { doc: LegalDoc }) {
  const id = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (
    <>
      <PageIntro eyebrow={`Last updated ${doc.updated}`} title={doc.title} intro={doc.intro} />
      <section className="pb-24 md:pb-36">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 md:px-8 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="On this page" className="hidden lg:block">
            <ol className="sticky top-28 space-y-2 text-sm text-ink-3">
              {doc.sections.map((s) => (
                <li key={s.heading}>
                  <a href={`#${id(s.heading)}`} className="transition-colors hover:text-brand-700">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-3xl space-y-10">
            {doc.sections.map((s) => (
              <section key={s.heading} id={id(s.heading)} className="scroll-mt-28">
                <h2 className="text-xl font-semibold text-ink md:text-2xl">{s.heading}</h2>
                <Body lines={s.body} />
              </section>
            ))}
            <p className="border-t border-line pt-6 text-sm text-ink-3">
              Questions? Write to{" "}
              <a href="mailto:info@ifleon.com" className="text-brand-700 underline-offset-4 hover:underline">
                info@ifleon.com
              </a>
              , or <Link to="/chat" className="text-brand-700 underline-offset-4 hover:underline">chat with Aria</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

/* Paragraphs, with runs of "- " lines as a bullet list. */
function Body({ lines }: { lines: string[] }) {
  const blocks: (string | string[])[] = [];
  for (const line of lines) {
    if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (Array.isArray(last)) last.push(line.slice(2));
      else blocks.push([line.slice(2)]);
    } else blocks.push(line);
  }
  return (
    <div className="mt-3 space-y-3 leading-relaxed text-ink-2">
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-brand-700">
            {b.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b}</p>
        ),
      )}
    </div>
  );
}
