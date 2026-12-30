"use client";

import { useEffect, useRef, useState } from "react";
import { Phone, Play, RotateCcw } from "lucide-react";
import { SAMPLE_CALLS } from "@/data/assistants";

/* Long enough to read a line before the next one comes. */
const readingTime = (text: string) => 900 + text.length * 32;

/*
 * A made-up phone call to read, or to play line by line. The whole call is there from the start (also
 * without JavaScript), and the lines still to come keep their place while playing, so nothing jumps.
 */
export function CallSample() {
  const [callId, setCallId] = useState(SAMPLE_CALLS[0].id);
  /* How many lines are shown while playing; null = all of them. */
  const [shown, setShown] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const call = SAMPLE_CALLS.find((c) => c.id === callId) ?? SAMPLE_CALLS[0];
  const playing = shown !== null;

  useEffect(() => {
    if (shown === null) return;
    const timer = setTimeout(() => setShown(shown >= call.lines.length ? null : shown + 1), readingTime(call.lines[shown - 1].text));
    return () => clearTimeout(timer);
  }, [shown, call]);

  const choose = (index: number) => {
    const i = (index + SAMPLE_CALLS.length) % SAMPLE_CALLS.length;
    setCallId(SAMPLE_CALLS[i].id);
    setShown(null);
    return i;
  };

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-brand-900 text-paper shadow-lift">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
        <p className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700">
            <Phone className="h-4 w-4" aria-hidden />
          </span>
          <span>
            <span className="block text-sm font-semibold">A clinic&apos;s phone</span>
            <span className="block text-xs text-brand-200">Sample call, made-up clinic</span>
          </span>
        </p>
        <button
          type="button"
          onClick={() => setShown(1)}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-sm font-semibold text-brand-950 transition hover:bg-white active:translate-y-px"
        >
          {playing ? <RotateCcw className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          {playing ? "Start again" : "Play it"}
        </button>
      </div>

      <div role="tablist" aria-label="Sample calls" className="flex gap-2 overflow-x-auto px-5 pt-5 sm:px-7">
        {SAMPLE_CALLS.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`call-tab-${c.id}`}
            aria-selected={c.id === call.id}
            aria-controls="call-lines"
            tabIndex={c.id === call.id ? 0 : -1}
            onClick={() => choose(i)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (step) tabs.current[choose(i + step)]?.focus();
            }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${
              c.id === call.id ? "border-brand-300 bg-brand-700 text-white" : "border-white/20 text-brand-100 hover:border-white/50"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ol id="call-lines" role="tabpanel" aria-labelledby={`call-tab-${call.id}`} className="space-y-3 px-5 py-6 sm:px-7 md:min-h-[26rem]">
        {call.lines.map((line, i) => {
          const hidden = playing && i >= shown;
          const caller = line.who === "Caller";
          return (
            <li
              key={`${call.id}-${i}`}
              className={`flex transition duration-500 ${caller ? "justify-end" : ""} ${hidden ? "invisible translate-y-2 opacity-0" : ""}`}
            >
              {line.who === "Note" ? (
                <p className="mt-2 border-t border-white/15 pt-4 text-sm leading-relaxed text-brand-200">{line.text}</p>
              ) : (
                <p
                  className={`max-w-[88%] rounded-2xl px-4 py-3 leading-relaxed ${
                    caller ? "rounded-br-md bg-white/10 text-paper" : "rounded-bl-md bg-paper text-ink"
                  }`}
                >
                  <span className={`block text-xs font-semibold ${caller ? "text-brand-200" : "text-brand-700"}`}>{line.who}</span>
                  {line.text}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
