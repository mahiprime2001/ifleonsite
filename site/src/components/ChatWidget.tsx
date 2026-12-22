"use client";

import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import { Marshmallow, type Mood } from "./Marshmallow";

/*
 * The front-desk receptionist (dashboard: Messages, Website chat). Shows only when switched on there.
 *
 * The marshmallow (Marshmallow.tsx) waits in the corner and, a moment after the page opens, waves and
 * says hello in a speech bubble (once per visit). In the chat she sits on the text box: she waves with
 * the greeting, looks down at the box while the visitor types, thinks while the AI works, and types
 * while her reply appears letter by letter.
 *
 * Like a real receptionist she asks the visitor's name and an email or phone before helping; the
 * dashboard decides what to say. The browser keeps the chat's token so a visitor can come back to the
 * same chat later.
 */

type Line = { role: "visitor" | "bot"; content: string };
type Status = { enabled: boolean; name?: string; greeting?: string };
type Result<T> = Partial<T> & { ok: boolean; error?: string };

const STORE = "ifleon-chat";
const HELLO_SHOWN = "ifleon-aria-hello";
const HELLO_AFTER_MS = 2500;
const WAVE_MS = 3000;
const LOOK_MS = 1200;
/* Her reply appears letter by letter, never taking longer than this in total. */
const TYPE_MAX_MS = 2200;
const TYPE_STEP_MS = 16;

async function call<T>(body: object): Promise<Result<T>> {
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json()) as Result<T>;
  } catch {
    return { ok: false, error: "Something went wrong. Please check your connection and try again." } as Result<T>;
  }
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  const [waving, setWaving] = useState(false);
  const [looking, setLooking] = useState(false);
  /* The reply being typed out: the whole text and how much of it shows. */
  const [typing, setTyping] = useState<{ text: string; shown: number } | null>(null);
  /* On phones the open chat fills the visible screen (the part above the keyboard); null elsewhere. */
  const [sheet, setSheet] = useState<{ top: number; height: number } | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lookTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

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
  }, [lines, busy, open, typing?.shown]);

  // On a computer the cursor goes straight to the text box. On a phone that would pop the keyboard up
  // over the greeting, so there the visitor taps the box when ready.
  useEffect(() => {
    if (open && window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, [open]);

  // Phones: the chat becomes a full-screen sheet that follows the visible area, so the keyboard never
  // pushes the header and greeting off screen, and the page behind it doesn't scroll.
  useEffect(() => {
    if (!open) return;
    const phone = window.matchMedia("(max-width: 639px)");
    const view = window.visualViewport;
    const update = () => setSheet(phone.matches && view ? { top: view.offsetTop, height: view.height } : null);
    const frame = requestAnimationFrame(update);
    view?.addEventListener("resize", update);
    view?.addEventListener("scroll", update);
    phone.addEventListener("change", update);
    const previous = document.body.style.overflow;
    if (phone.matches) document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      view?.removeEventListener("resize", update);
      view?.removeEventListener("scroll", update);
      phone.removeEventListener("change", update);
      document.body.style.overflow = previous;
      setSheet(null);
    };
  }, [open]);

  // Say hello once per visit, a moment after the page opens.
  useEffect(() => {
    if (!status?.enabled || sessionStorage.getItem(HELLO_SHOWN)) return;
    const timer = setTimeout(() => setHello(true), HELLO_AFTER_MS);
    return () => clearTimeout(timer);
  }, [status?.enabled]);

  // A wave lasts a few seconds.
  useEffect(() => {
    if (!waving) return;
    const timer = setTimeout(() => setWaving(false), WAVE_MS);
    return () => clearTimeout(timer);
  }, [waving]);

  // Type the reply out, then add it to the chat.
  useEffect(() => {
    if (!typing) return;
    const step = Math.max(1, Math.ceil(typing.text.length / (TYPE_MAX_MS / TYPE_STEP_MS)));
    const timer = setTimeout(() => {
      const shown = typing.shown + step;
      if (shown < typing.text.length) return setTyping({ ...typing, shown });
      // all typed: it becomes an ordinary message
      setLines((l) => [...l, { role: "bot", content: typing.text }]);
      setTyping(null);
    }, TYPE_STEP_MS);
    return () => clearTimeout(timer);
  }, [typing]);

  useEffect(() => () => clearTimeout(lookTimer.current), []);

  if (!status?.enabled) return null;
  const receptionist = status.name || "IFLEON";

  const mood: Mood = typing ? "type" : busy ? "think" : looking ? "look" : waving ? "wave" : "idle";

  function dismissHello() {
    setHello(false);
    sessionStorage.setItem(HELLO_SHOWN, "1");
  }

  function toggle() {
    dismissHello();
    if (!open) setWaving(true); // she waves with the greeting
    setOpen((o) => !o);
  }

  function onType(value: string) {
    setText(value);
    setLooking(true);
    clearTimeout(lookTimer.current);
    lookTimer.current = setTimeout(() => setLooking(false), LOOK_MS);
  }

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
    // The greeting was shown before the chat existed; keep it as the chat's first line.
    setLines((l) => [{ role: "bot", content: status?.greeting ?? "" }, ...l]);
    return result.token;
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const said = text.trim();
    if (!said || busy || typing) return;
    setError(null);
    setText("");
    setLooking(false);
    setWaving(false);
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
      if (reducedMotion()) setLines((l) => [...l, { role: "bot", content: result.reply! }]);
      else setTyping({ text: result.reply, shown: 0 });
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
    setTyping(null);
    setError(null);
  }

  // Before the chat starts, the greeting is shown from the settings; after, it's the chat's own first line.
  const shown: Line[] = token ? lines : [{ role: "bot", content: status.greeting ?? "" }, ...lines];
  const bubble = "whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-paper px-4 py-2.5 text-sm text-ink";

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label={`Chat with ${receptionist} from IFLEON`}
          className={
            sheet
              ? "fixed inset-x-0 z-[80] flex flex-col overflow-hidden bg-white"
              : "surface flex h-[min(36rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden shadow-lift"
          }
          style={sheet ? { top: sheet.top, height: sheet.height } : undefined}
        >
          <header className="flex items-center justify-between gap-3 bg-brand-900 px-5 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <span className="relative flex size-10 items-center justify-center rounded-full bg-white/10">
                <Marshmallow size={34} still />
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

          <ol ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 pb-[4.5rem] pt-4" aria-live="polite">
            {shown.map((l, i) =>
              l.role === "visitor" ? (
                <li key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-brand-700 px-4 py-2.5 text-sm text-white">
                  {l.content}
                </li>
              ) : (
                <li key={i} className="flex max-w-[88%] items-end gap-2">
                  {/* her face beside the last of her messages in a row, like a messenger */}
                  <span className="w-7 shrink-0">{shown[i + 1]?.role !== "bot" && !typing && <Marshmallow size={28} still />}</span>
                  <span className={bubble}>{l.content}</span>
                </li>
              ),
            )}
            {typing && (
              <li className="flex max-w-[88%] items-end gap-2" aria-hidden>
                <span className="w-7 shrink-0">
                  <Marshmallow size={28} still />
                </span>
                <span className={bubble}>
                  {typing.text.slice(0, typing.shown)}
                  <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-ink-3 align-middle" />
                </span>
              </li>
            )}
            {busy && (
              <li className="flex items-end gap-2">
                <span className="w-7 shrink-0" />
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

          <form onSubmit={send} className="relative flex items-end gap-2 border-t border-line p-3">
            {/* she sits on the text box: waves, watches you type, thinks, types her answer */}
            <span className="pointer-events-none absolute -top-[4.15rem] right-3">
              <Marshmallow size={72} mood={mood} />
            </span>
            <label className="sr-only" htmlFor="chat-text">
              Your message
            </label>
            <textarea
              id="chat-text"
              ref={inputRef}
              value={text}
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={1}
              maxLength={1000}
              placeholder="Type a message…"
              className="input max-h-28 min-h-11 flex-1 resize-none !py-2.5 !text-base sm:!text-sm"
            />
            <button
              type="submit"
              disabled={busy || Boolean(typing) || !text.trim()}
              aria-label="Send"
              className="btn-primary !size-11 shrink-0 !p-0 disabled:opacity-50"
            >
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
          {/* the tail of the speech bubble, pointing at her */}
          <span aria-hidden className="absolute -bottom-1.5 right-6 size-3 rotate-45 border-b border-r border-line bg-white" />
        </div>
      )}

      {!sheet && (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={open ? "Close chat" : `Chat with ${receptionist}, the AI assistant`}
          className={`relative flex size-16 items-center justify-center rounded-full shadow-lift transition active:translate-y-px ${
            open
              ? "bg-brand-700 text-white hover:bg-brand-800"
              : "aria-bob bg-brand-100 ring-4 ring-white hover:ring-brand-200 hover:[animation-play-state:paused] focus-visible:[animation-play-state:paused]"
          }`}
        >
          {open ? (
            <X className="size-6" aria-hidden />
          ) : (
            <>
              <Marshmallow size={54} mood={hello ? "wave" : "idle"} />
              <span aria-hidden className="absolute bottom-0.5 right-0.5 size-3.5 rounded-full bg-emerald-400 ring-2 ring-white" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
