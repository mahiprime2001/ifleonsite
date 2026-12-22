"use client";

import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import { Aria } from "./Aria";

/*
 * The front-desk receptionist (dashboard: Messages, Website chat). Shows only when switched on there.
 * Aria (Aria.tsx) waits in the corner and, a moment after the page opens, says hello in a speech
 * bubble, so visitors know an AI assistant is there to chat; closing the bubble keeps it closed for
 * the rest of the visit.
 * Like a real receptionist it asks the visitor's name and an email or phone in the chat before helping;
 * the dashboard decides what to say. The browser keeps the chat's token so a visitor can come back to
 * the same chat later.
 */

type Line = { role: "visitor" | "bot"; content: string };
type Status = { enabled: boolean; name?: string; greeting?: string };
type Result<T> = Partial<T> & { ok: boolean; error?: string };

const STORE = "ifleon-chat";
const HELLO_SHOWN = "ifleon-aria-hello";
const HELLO_AFTER_MS = 2500;

async function call<T>(body: object): Promise<Result<T>> {
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json()) as Result<T>;
  } catch {
    return { ok: false, error: "Something went wrong. Please check your connection and try again." } as Result<T>;
  }
}

export function ChatWidget() {
  const [status, setStatus] = useState<Status | null>(null);
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [visitor, setVisitor] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hello, setHello] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Is the chat on? And is there an earlier chat in this browser to continue?
  useEffect(() => {
    let stop = false;
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json() as Promise<Status>)
      .then(async (s) => {
        if (stop || !s.enabled) return;
        setStatus(s);
        const saved = localStorage.getItem(STORE);
        if (!saved) return;
        const chat = await call<{ name: string; messages: Line[] }>({ action: "resume", token: saved });
        if (stop) return;
        if (chat.ok && chat.messages) {
          setToken(saved);
          setVisitor(chat.name ?? "");
          setLines(chat.messages.map(({ role, content }) => ({ role, content })));
        } else localStorage.removeItem(STORE);
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [lines, busy, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Say hello once per visit, a moment after the page opens.
  useEffect(() => {
    if (!status?.enabled || sessionStorage.getItem(HELLO_SHOWN)) return;
    const timer = setTimeout(() => setHello(true), HELLO_AFTER_MS);
    return () => clearTimeout(timer);
  }, [status?.enabled]);

  if (!status?.enabled) return null;

  function dismissHello() {
    setHello(false);
    sessionStorage.setItem(HELLO_SHOWN, "1");
  }

  function toggle() {
    dismissHello();
    setOpen((o) => !o);
  }
  const receptionist = status.name || "IFLEON";

  /* The chat starts on the first message, so just opening the window doesn't create one. */
  async function ensureChat() {
    if (token) return token;
    const result = await call<{ token: string }>({ action: "start" });
    if (!result.ok || !result.token) {
      setError(result.error ?? "Something went wrong.");
      return null;
    }
    localStorage.setItem(STORE, result.token);
    setToken(result.token);
    return result.token;
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const said = text.trim();
    if (!said || busy) return;
    setError(null);
    setText("");
    setLines((l) => [...l, { role: "visitor", content: said }]);
    setBusy(true);
    const chat = await ensureChat();
    if (!chat) {
      setBusy(false);
      return;
    }
    const result = await call<{ reply: string; name: string }>({ action: "send", token: chat, text: said });
    setBusy(false);
    if (result.ok && result.reply) {
      if (result.name) setVisitor(result.name);
      setLines((l) => [...l, { role: "bot", content: result.reply! }]);
      return;
    }
    if (result.error?.includes("start again")) restart();
    setError(result.error ?? "Something went wrong.");
  }

  function restart() {
    localStorage.removeItem(STORE);
    setToken(null);
    setVisitor("");
    setLines([]);
    setError(null);
  }

  // Before the chat starts, the greeting is shown from the settings; after, it's the chat's own first line.
  const shown: Line[] = token ? lines : [{ role: "bot", content: status.greeting ?? "" }, ...lines];

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label={`Chat with ${receptionist} from IFLEON`}
          className="surface flex h-[min(34rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden shadow-lift"
        >
          <header className="flex items-center justify-between gap-3 bg-brand-900 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="relative">
                <Aria size={40} className="rounded-full ring-2 ring-white/30" />
                <span aria-hidden className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-900" />
              </span>
              <div>
                <p className="font-semibold">{receptionist}</p>
                <p className="text-xs text-white/70">IFLEON front desk · AI assistant</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/10">
              <X className="size-5" aria-hidden />
            </button>
          </header>

          <ol ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {shown.map((l, i) =>
              l.role === "visitor" ? (
                <li key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-brand-700 px-4 py-2.5 text-sm text-white">
                  {l.content}
                </li>
              ) : (
                <li key={i} className="flex max-w-[90%] items-end gap-2">
                  {/* Her face beside the last of her messages in a row, like a messenger. */}
                  <span className="w-7 shrink-0">{shown[i + 1]?.role !== "bot" && <Aria size={28} />}</span>
                  <span className="whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-paper px-4 py-2.5 text-sm text-ink">{l.content}</span>
                </li>
              ),
            )}
            {busy && (
              <li className="flex items-end gap-2">
                <Aria size={28} />
                <span className="rounded-2xl rounded-bl-sm bg-paper px-4 py-3 text-ink-3">
                  <span className="sr-only">{receptionist} is typing</span>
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

          <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
            <label className="sr-only" htmlFor="chat-text">
              Your message
            </label>
            <textarea
              id="chat-text"
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={1}
              maxLength={1000}
              placeholder="Type a message…"
              className="input max-h-28 min-h-11 flex-1 resize-none !py-2.5 text-sm"
            />
            <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="btn-primary !size-11 shrink-0 !p-0 disabled:opacity-50">
              <Send className="size-4" aria-hidden />
            </button>
          </form>
          <p className="px-4 pb-2 text-center text-[0.68rem] text-ink-3">
            {token && visitor ? (
              <button type="button" onClick={restart} className="hover:text-ink">
                Not {visitor}? Start a new chat
              </button>
            ) : (
              "Your details are used only to get back to you."
            )}
          </p>
        </section>
      )}

      {hello && !open && (
        <div role="status" className="aria-pop surface relative mr-2 max-w-[16rem] p-4 pr-9 text-sm text-ink shadow-lift">
          <button type="button" onClick={toggle} className="text-left">
            {visitor ? (
              <>
                Welcome back, {visitor}! 👋 <span className="text-ink-2">Shall we carry on with our chat?</span>
              </>
            ) : (
              <>
                <span className="font-semibold">Hi! I&apos;m {receptionist} 👋</span>
                <span className="mt-1 block text-ink-2">I&apos;m the AI assistant here. Ask me anything about IFLEON, I&apos;m happy to help.</span>
              </>
            )}
          </button>
          <button type="button" onClick={dismissHello} aria-label="Hide this message" className="absolute right-2 top-2 rounded-full p-1 text-ink-3 hover:bg-paper hover:text-ink">
            <X className="size-3.5" aria-hidden />
          </button>
          {/* the tail of the speech bubble, pointing at Aria */}
          <span aria-hidden className="absolute -bottom-1.5 right-6 size-3 rotate-45 border-b border-r border-line bg-white" />
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? "Close chat" : `Chat with ${receptionist}, the AI assistant`}
        className={`group relative flex size-16 items-center justify-center rounded-full shadow-lift transition active:translate-y-px ${
          open ? "bg-brand-700 text-white hover:bg-brand-800" : "aria-bob bg-white ring-4 ring-white hover:ring-brand-100 hover:[animation-play-state:paused] focus-visible:[animation-play-state:paused]"
        }`}
      >
        {open ? (
          <X className="size-6" aria-hidden />
        ) : (
          <>
            <Aria size={64} wave={hello} className="rounded-full" />
            <span aria-hidden className="absolute bottom-0.5 right-0.5 size-3.5 rounded-full bg-emerald-400 ring-2 ring-white" />
          </>
        )}
      </button>
    </div>
  );
}
