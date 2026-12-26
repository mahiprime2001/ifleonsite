"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Globe, Lightbulb, NotebookPen, Phone, RefreshCw, Sun, Video, X } from "lucide-react";
import type { OwnerCall, OwnerEnquiry, PrivateChat } from "./usePrivateChat";

const DASHBOARD = "https://dashboard.ifleon.com/admin";

/* One tap, and the assistant does it in the chat. */
const ASK = [
  { label: "Check the websites", say: "How are the websites doing?", Icon: Globe },
  { label: "My notes", say: "Show my notes", Icon: NotebookPen },
  { label: "Blog topics", say: "Show my blog topics", Icon: Lightbulb },
];

const LINKS = [
  { label: "Inbox", path: "/messages" },
  { label: "Write a post", path: "/posts/new" },
  { label: "Documents", path: "/documents" },
  { label: "Clients", path: "/clients" },
];

const ago = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/*
 * The owner's day, on /my-assistant: calls to confirm and coming up, new enquiries, and shortcuts.
 * Email addresses and phone numbers are never here (the page opens with only a code); they're a tap
 * away on the dashboard. The data: dashboard/src/lib/owner-today.ts.
 */
export function TodayPanel({ chat }: { chat: PrivateChat }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { today } = chat;
  const waiting = today ? today.enquiryCount + today.calls.filter((c) => c.status === "pending" && !c.past).length : 0;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);

  const now = today?.calls.filter((c) => c.today) ?? [];
  const later = today?.calls.filter((c) => !c.today) ?? [];

  return (
    <div ref={box} className="sm:relative">
      <button
        ref={toggle}
        type="button"
        onClick={() => {
          setOpen(!open);
          if (!open) void chat.loadToday();
        }}
        aria-expanded={open}
        aria-label={waiting ? `Today, ${waiting} waiting` : "Today"}
        className="relative inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 py-1.5 text-sm text-ink hover:border-brand-600/40"
      >
        <Sun className="size-4" aria-hidden /> <span className="hidden min-[420px]:inline">Today</span>
        {waiting > 0 && (
          <span aria-hidden className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[0.68rem] font-semibold text-white">
            {waiting > 99 ? "99+" : waiting}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Today"
          className="absolute inset-x-2 top-16 z-[90] max-h-[calc(100%-5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-4 text-left text-ink shadow-lift sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-[min(36rem,70vh)] sm:w-[26rem]"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Today</h2>
            <div className="flex">
              <button type="button" onClick={() => void chat.loadToday()} disabled={chat.todayBusy} aria-label="Refresh" className="rounded-full p-2.5 text-ink-3 hover:bg-paper hover:text-ink">
                <RefreshCw className={`size-4 ${chat.todayBusy ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2.5 text-ink-3 hover:bg-paper hover:text-ink">
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          {chat.todayNote && (
            <p role="status" className={`mt-2 rounded-xl px-3 py-2 text-sm ${chat.todayNote.bad ? "bg-red-50 text-red-700" : "bg-brand-50 text-brand-800"}`}>
              {chat.todayNote.text}
            </p>
          )}

          {!today ? (
            !chat.todayNote && <p className="py-6 text-sm text-ink-3">Loading…</p>
          ) : (
            <>
              <Heading>Calls today</Heading>
              {now.length ? <Calls calls={now} chat={chat} /> : <Nothing>No calls today.</Nothing>}
              {later.length > 0 && (
                <>
                  <Heading>Coming up</Heading>
                  <Calls calls={later} chat={chat} />
                </>
              )}

              <Heading>New enquiries{today.enquiryCount > 0 && ` (${today.enquiryCount})`}</Heading>
              {today.enquiries.length ? (
                <ul className="divide-y divide-line">
                  {today.enquiries.map((m) => (
                    <Enquiry key={m.id} enquiry={m} chat={chat} />
                  ))}
                </ul>
              ) : (
                <Nothing>You&apos;re all caught up.</Nothing>
              )}
            </>
          )}

          <Heading>Quick actions</Heading>
          <div className="flex flex-wrap gap-2 pt-1">
            {ASK.map(({ label, say, Icon }) => (
              <button
                key={label}
                type="button"
                disabled={chat.busy || Boolean(chat.typing)}
                onClick={() => {
                  setOpen(false);
                  void chat.send(say);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-sm hover:border-brand-700 hover:text-brand-700 disabled:opacity-50"
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink-3">On the dashboard:</p>
          <div className="mt-1 flex flex-wrap gap-x-5">
            {LINKS.map((l) => (
              <DashLink key={l.path} path={l.path}>
                {l.label}
              </DashLink>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-1 mt-5 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-3">{children}</h3>
);
const Nothing = ({ children }: { children: React.ReactNode }) => <p className="py-1.5 text-sm text-ink-3">{children}</p>;

function DashLink({ path, children }: { path: string; children: React.ReactNode }) {
  return (
    <a href={`${DASHBOARD}${path}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900">
      {children} <ArrowUpRight className="size-3.5" aria-hidden />
    </a>
  );
}

function Calls({ calls, chat }: { calls: OwnerCall[]; chat: PrivateChat }) {
  return (
    <ul className="divide-y divide-line">
      {calls.map((c) => (
        <CallRow key={c.id} call={c} chat={chat} />
      ))}
    </ul>
  );
}

function CallRow({ call: c, chat }: { call: OwnerCall; chat: PrivateChat }) {
  /* Both answers email the visitor, so a second tap is asked for. */
  const [sure, setSure] = useState<boolean | null>(null);
  const small = "inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium disabled:opacity-50";
  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words font-medium">{c.name}</p>
          <p className="mt-0.5 flex items-baseline gap-1.5 text-sm text-ink-2">
            {c.by === "phone" ? <Phone className="size-3.5 shrink-0" aria-hidden /> : <Video className="size-3.5 shrink-0" aria-hidden />}
            <span>
              {c.when} <span className="whitespace-nowrap text-ink-3">· {c.by === "phone" ? "you call them" : "send a link"}</span>
            </span>
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${c.status === "confirmed" ? "bg-brand-50 text-brand-800" : "bg-amber-50 text-amber-800"}`}>
          {c.status === "confirmed" ? "Confirmed" : c.past ? "Not answered" : "Waiting"}
        </span>
      </div>
      {c.status === "pending" && !c.past && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {sure === null ? (
            <>
              <button type="button" onClick={() => setSure(true)} className={`${small} gap-1.5 bg-brand-700 text-white hover:bg-brand-800`}>
                <Check className="size-4" aria-hidden /> Confirm
              </button>
              <button type="button" onClick={() => setSure(false)} className={`${small} border border-line-strong hover:border-ink/30`}>
                Another time
              </button>
            </>
          ) : (
            <>
              <p className="w-full text-sm text-ink-2">{sure ? "Tell them the call is confirmed?" : "Tell them this time doesn't work?"}</p>
              <button
                type="button"
                disabled={chat.todayBusy}
                onClick={() => void chat.answerCall(c.id, sure).then(() => setSure(null))}
                className={`${small} bg-brand-700 text-white hover:bg-brand-800`}
              >
                Yes, send it
              </button>
              <button type="button" onClick={() => setSure(null)} className={`${small} border border-line-strong hover:border-ink/30`}>
                Back
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function Enquiry({ enquiry: m, chat }: { enquiry: OwnerEnquiry; chat: PrivateChat }) {
  return (
    <li className="py-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 break-words font-medium">{m.name}</p>
        <p className="shrink-0 text-xs text-ink-3">{ago(m.at)}</p>
      </div>
      {m.subject && <p className="break-words text-sm text-ink-2">{m.subject}</p>}
      <p className="mt-1 break-words text-sm text-ink-3">{m.preview}</p>
      <div className="flex gap-5">
        <DashLink path={`/messages/${m.id}`}>Open and reply</DashLink>
        <button type="button" disabled={chat.todayBusy} onClick={() => void chat.enquirySeen(m.id)} className="min-h-10 text-sm font-medium text-ink-2 hover:text-ink disabled:opacity-50">
          Mark as read
        </button>
      </div>
    </li>
  );
}
