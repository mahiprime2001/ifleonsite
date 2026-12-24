"use client";

import { ArrowUpRight, CalendarClock, Download, X } from "lucide-react";
import { Link } from "@/lib/router";
import { useEffect, useRef, useState } from "react";
import { Marshmallow } from "../Marshmallow";
import type { AriaChat, ProjectCard, SlotDay } from "./useAriaChat";

/*
 * The conversation with Aria: her messages with her face beside the last of each run (like a
 * messenger), the visitor's on the right, her reply typing out, the thinking dots, and any error.
 * When she offers a call, the open times show under her message to pick from.
 * Used by the corner bubble (ChatWidget.tsx) and the /chat page; scrolls to the newest line.
 */
export function ChatThread({ chat, className = "", large = false }: { chat: AriaChat; className?: string; large?: boolean }) {
  const listRef = useRef<HTMLOListElement>(null);
  const { shown, typing, busy, error, receptionist, slots, cards } = chat;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [shown.length, busy, typing?.shown, error, slots, cards, chat.confirm]);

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
        {cards && !typing && !busy && (
          <li className={`${faceBox === "w-9" ? "pl-11" : "pl-9"} space-y-2`}>
            {cards.map((p) => (
              <ProjectTile key={p.slug} project={p} large={large} />
            ))}
          </li>
        )}
        {chat.confirm && !typing && !busy && (
          <li className={`${faceBox === "w-9" ? "pl-11" : "pl-9"} flex flex-wrap gap-2`}>
            <button type="button" onClick={() => void chat.answerConfirm(true)} className="btn-primary !px-4 !py-2 text-sm">
              ✅ {chat.confirm.label}
            </button>
            <button type="button" onClick={() => void chat.answerConfirm(false)} className="btn-secondary !px-4 !py-2 text-sm">
              Cancel
            </button>
          </li>
        )}
        {slots && !typing && !busy && (
          <li>
            <SlotPicker days={slots} large={large} onPick={chat.book} onClose={chat.closeSlots} />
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

/* Open call times: a day, then a time. Picking one asks the team to confirm it. */
function SlotPicker({ days, large, onPick, onClose }: { days: SlotDay[]; large: boolean; onPick: (at: string, label: string) => void; onClose: () => void }) {
  const [day, setDay] = useState(0);
  const current = days[Math.min(day, days.length - 1)];
  const chip = large ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs";
  return (
    <div className="rounded-2xl border border-line bg-white p-3 text-ink shadow-sm">
      <div className="mb-2 flex items-center gap-2">
        <CalendarClock aria-hidden className="size-4 text-brand-700" />
        <p className={`flex-1 font-medium ${large ? "text-sm" : "text-xs"}`}>Pick a time for a free call (India time)</p>
        <button type="button" onClick={onClose} aria-label="Close the call times" className="rounded-full p-1 text-ink-3 hover:bg-paper hover:text-ink">
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Day">
        {days.map((d, i) => (
          <button
            key={d.day}
            type="button"
            role="tab"
            aria-selected={i === day}
            onClick={() => setDay(i)}
            className={`shrink-0 rounded-full border ${chip} ${i === day ? "border-brand-700 bg-brand-700 text-white" : "border-line text-ink-2 hover:border-brand-700"}`}
          >
            {d.day}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {current.slots.map((s) => (
          <button
            key={s.at}
            type="button"
            onClick={() => onPick(s.at, `${current.day}, ${s.time} IST`)}
            className={`rounded-lg border border-line bg-paper ${chip} tabular-nums text-ink hover:border-brand-700 hover:text-brand-700`}
          >
            {s.time}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.7rem] text-ink-3">Nothing is booked until the team confirms it by email.</p>
    </div>
  );
}

/* A project Aria mentioned: its name and summary, with links to its page and its download. */
function ProjectTile({ project: p, large }: { project: ProjectCard; large: boolean }) {
  return (
    <div className="max-w-[88%] rounded-2xl border border-line bg-white p-3 text-ink shadow-sm">
      {p.category && <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-3">{p.category}</p>}
      <p className={`font-medium ${large ? "text-[0.95rem]" : "text-sm"}`}>{p.title}</p>
      {p.summary && <p className={`mt-0.5 line-clamp-2 text-ink-2 ${large ? "text-sm" : "text-xs"}`}>{p.summary}</p>}
      <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
        <Link to={`/projects/${p.slug}`} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 hover:border-brand-700 hover:text-brand-700">
          View project <ArrowUpRight aria-hidden className="size-3" />
        </Link>
        {p.downloads && (
          <Link to={`/projects/${p.slug}#download`} className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-1 text-white hover:bg-brand-800">
            <Download aria-hidden className="size-3" /> Download
          </Link>
        )}
      </div>
    </div>
  );
}
