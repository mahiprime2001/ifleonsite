"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";

/*
 * The chat bot (dashboard: Messages, Website chat). Shows only when switched on there. A visitor gives
 * their name and an email or phone first, then asks; the browser keeps the chat's token so they can
 * come back to the same chat later.
 */

type Line = { role: "visitor" | "bot"; content: string };
type Status = { enabled: boolean; greeting?: string };

const STORE = "ifleon-chat";

async function call<T>(body: object): Promise<Partial<T> & { ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await res.json();
  } catch {
    return { ok: false, error: "Something went wrong. Please check your connection and try again." } as Partial<T> & { ok: boolean; error?: string };
  }
}

export function ChatWidget() {
  const [status, setStatus] = useState<Status | null>(null);
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [details, setDetails] = useState({ name: "", email: "", phone: "", website: "" });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
          setName(chat.name ?? "");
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
    if (open && token) inputRef.current?.focus();
  }, [open, token]);

  if (!status?.enabled) return null;

  async function start(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!details.name.trim()) return setError("Please enter your name.");
    if (!details.email.trim() && !details.phone.trim()) return setError("Please enter your email or phone number, so we can get back to you.");
    setBusy(true);
    const result = await call<{ token: string; name: string }>({ action: "start", ...details });
    setBusy(false);
    if (!result.ok || !result.token) return setError(result.error ?? "Something went wrong.");
    localStorage.setItem(STORE, result.token);
    setToken(result.token);
    setName(result.name ?? details.name);
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const question = text.trim();
    if (!question || !token || busy) return;
    setError(null);
    setText("");
    setLines((l) => [...l, { role: "visitor", content: question }]);
    setBusy(true);
    const result = await call<{ reply: string }>({ action: "send", token, text: question });
    setBusy(false);
    if (result.ok && result.reply) return setLines((l) => [...l, { role: "bot", content: result.reply! }]);
    if (result.error?.includes("start again")) restart();
    setError(result.error ?? "Something went wrong.");
  }

  function restart() {
    localStorage.removeItem(STORE);
    setToken(null);
    setName("");
    setLines([]);
    setError(null);
  }

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label="Chat with IFLEON"
          className="surface flex h-[min(34rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden shadow-lift"
        >
          <header className="flex items-center justify-between gap-3 bg-brand-900 px-5 py-4 text-white">
            <div>
              <p className="font-semibold">Ask IFLEON</p>
              <p className="text-xs text-white/70">AI assistant · the team follows up</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/10">
              <X className="size-5" aria-hidden />
            </button>
          </header>

          <ol ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <li className="max-w-[85%] rounded-2xl rounded-tl-sm bg-paper px-4 py-2.5 text-sm text-ink">{status.greeting}</li>
            {lines.map((l, i) => (
              <li
                key={i}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                  l.role === "visitor" ? "ml-auto rounded-tr-sm bg-brand-700 text-white" : "rounded-tl-sm bg-paper text-ink"
                }`}
              >
                {l.content}
              </li>
            ))}
            {busy && token && (
              <li className="w-fit rounded-2xl rounded-tl-sm bg-paper px-4 py-2.5 text-sm text-ink-3" aria-label="Typing">
                …
              </li>
            )}
          </ol>

          {error && (
            <p role="alert" className="mx-4 mb-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          {token ? (
            <>
              <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
                <label className="sr-only" htmlFor="chat-text">
                  Your question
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
                  placeholder="Type your question…"
                  className="input max-h-28 min-h-11 flex-1 resize-none !py-2.5 text-sm"
                />
                <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="btn-primary !size-11 shrink-0 !p-0 disabled:opacity-50">
                  <Send className="size-4" aria-hidden />
                </button>
              </form>
              <button type="button" onClick={restart} className="pb-2 text-[0.7rem] text-ink-3 hover:text-ink">
                Not {name || "you"}? Start a new chat
              </button>
            </>
          ) : (
            <form onSubmit={start} className="space-y-2 border-t border-line p-4">
              <p className="text-sm text-ink-2">Before we chat, how can we reach you?</p>
              <input
                value={details.name}
                onChange={(e) => setDetails({ ...details, name: e.target.value })}
                placeholder="Your name"
                aria-label="Your name"
                autoComplete="name"
                maxLength={200}
                required
                className="input !py-2.5 text-sm"
              />
              <input
                type="email"
                value={details.email}
                onChange={(e) => setDetails({ ...details, email: e.target.value })}
                placeholder="Email"
                aria-label="Email"
                autoComplete="email"
                maxLength={320}
                className="input !py-2.5 text-sm"
              />
              <input
                type="tel"
                value={details.phone}
                onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                placeholder="Phone (or just email)"
                aria-label="Phone"
                autoComplete="tel"
                maxLength={40}
                className="input !py-2.5 text-sm"
              />
              {/* Left empty by people; bots fill it in. */}
              <input
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                value={details.website}
                onChange={(e) => setDetails({ ...details, website: e.target.value })}
                className="absolute -left-[9999px] size-px opacity-0"
              />
              <button type="submit" disabled={busy} className="btn-primary w-full !py-2.5 disabled:opacity-60">
                {busy ? "Starting…" : "Start chat"}
              </button>
              <p className="text-[0.7rem] leading-snug text-ink-3">We use these only to reply to you. Answers come from an AI; the team checks in.</p>
            </form>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with us"}
        className="flex size-14 items-center justify-center rounded-full bg-brand-700 text-white shadow-lift transition hover:bg-brand-800 active:translate-y-px"
      >
        {open ? <X className="size-6" aria-hidden /> : <MessageCircle className="size-6" aria-hidden />}
      </button>
    </div>
  );
}
