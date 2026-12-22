"use client";

import { useEffect, useRef } from "react";
import { Marshmallow } from "../Marshmallow";
import type { AriaChat } from "./useAriaChat";

/*
 * The conversation with Aria: her messages with her face beside the last of each run (like a
 * messenger), the visitor's on the right, her reply typing out, the thinking dots, and any error.
 * Used by the corner bubble (ChatWidget.tsx) and the /chat page; scrolls to the newest line.
 */
export function ChatThread({ chat, className = "", large = false }: { chat: AriaChat; className?: string; large?: boolean }) {
  const listRef = useRef<HTMLOListElement>(null);
  const { shown, typing, busy, error, receptionist } = chat;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [shown.length, busy, typing?.shown, error]);

  const text = large ? "text-[0.95rem] leading-relaxed" : "text-sm";
  const bubble = `whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-paper px-4 py-2.5 ${text} text-ink`;
  const face = large ? 34 : 28;
  const faceBox = large ? "w-9" : "w-7";

  return (
    <>
      <ol ref={listRef} className={`space-y-3 overflow-y-auto ${className}`} aria-live="polite">
        {shown.map((l, i) =>
          l.role === "visitor" ? (
            <li key={i} className={`ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-brand-700 px-4 py-2.5 ${text} text-white`}>
              {l.content}
            </li>
          ) : (
            <li key={i} className="flex max-w-[88%] items-end gap-2">
              <span className={`${faceBox} shrink-0`}>{shown[i + 1]?.role !== "bot" && !typing && <Marshmallow size={face} still />}</span>
              <span className={bubble}>{l.content}</span>
            </li>
          ),
        )}
        {typing && (
          <li className="flex max-w-[88%] items-end gap-2" aria-hidden>
            <span className={`${faceBox} shrink-0`}>
              <Marshmallow size={face} still />
            </span>
            <span className={bubble}>
              {typing.text.slice(0, typing.shown)}
              <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-ink-3 align-middle" />
            </span>
          </li>
        )}
        {busy && (
          <li className="flex items-end gap-2">
            <span className={`${faceBox} shrink-0`} />
            <span className="rounded-2xl rounded-bl-sm bg-paper px-4 py-3 text-ink-3">
              <span className="sr-only">{receptionist} is thinking</span>
              <span aria-hidden className="flex gap-1">
                <span className="aria-dot size-1.5 rounded-full bg-current" />
                <span className="aria-dot size-1.5 rounded-full bg-current [animation-delay:0.15s]" />
                <span className="aria-dot size-1.5 rounded-full bg-current [animation-delay:0.3s]" />
              </span>
            </span>
          </li>
        )}
      </ol>
      {error && (
        <p role="alert" className="mx-4 mb-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}
    </>
  );
}
