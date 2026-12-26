"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Maximize2, Send, X } from "lucide-react";
import { Link } from "@/lib/router";
import { Marshmallow } from "./Marshmallow";
import { ChatThread } from "./aria/ChatThread";
import { useAriaChat } from "./aria/useAriaChat";

/*
 * The front-desk receptionist (dashboard: Messages, Website chat). Shows only when switched on there,
 * and not on /chat (that page is the chat itself, with voice; see views/ChatPage.tsx).
 *
 * The marshmallow (Marshmallow.tsx) waits in the corner and, a moment after the page opens, waves and
 * says hello in a speech bubble (once per visit). In the chat she sits on the text box: she waves with
 * the greeting, looks down at the box while the visitor types, thinks while the AI works, and types
 * while her reply appears letter by letter. The conversation itself lives in aria/useAriaChat.ts.
 */

const HELLO_SHOWN = "ifleon-aria-hello";

/* What she says first and a one-tap question, for the page the visitor is on. */
function pageHint(path: string): { hello?: string; ask: string } | null {
  if (path === "/pricing") return { hello: "Questions about pricing? I can explain how it works.", ask: "Which way of working suits my project?" };
  if (/^\/projects\/[\w-]+$/.test(path)) return { hello: "Curious about this project? Ask me anything about it.", ask: "Tell me about this project" };
  if (path === "/projects") return { ask: "Do you have apps I can download?" };
  if (path.startsWith("/services")) return { ask: "Which service fits my business?" };
  if (path === "/portfolio") return { ask: "Have you done work like mine before?" };
  return null;
}
const HELLO_AFTER_MS = 2500;
/* The bubble covers a bit of the page, so it leaves by itself (unless they're pointing at it). */
const HELLO_FOR_MS = 8000;

export function ChatWidget() {
  const pathname = usePathname();
  const chat = useAriaChat();
  const [open, setOpen] = useState(false);
  const [hello, setHello] = useState(false);
  /* Pointer or keyboard is on the bubble: keep it. */
  const [helloHeld, setHelloHeld] = useState(false);
  /* On phones the open chat fills the visible screen (the part above the keyboard); null elsewhere. */
  const [sheet, setSheet] = useState<{ top: number; height: number } | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // the full chat pages have their own chat (and the private assistant is no place for Aria)
  const onChatPage = pathname === "/chat" || pathname === "/my-assistant";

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

  // Say hello once per visit, a moment after the page opens. On phones, where the bubble would sit on
  // the headline, only once they've scrolled past the first screen.
  useEffect(() => {
    if (!chat.enabled || onChatPage || sessionStorage.getItem(HELLO_SHOWN)) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wave = () => {
      timer = setTimeout(() => setHello(true), HELLO_AFTER_MS);
    };
    if (!window.matchMedia("(max-width: 639px)").matches) {
      wave();
      return () => clearTimeout(timer);
    }
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.8) return;
      window.removeEventListener("scroll", onScroll);
      wave();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, [chat.enabled, onChatPage]);

  useEffect(() => {
    if (!hello || helloHeld) return;
    const timer = setTimeout(() => {
      setHello(false);
      sessionStorage.setItem(HELLO_SHOWN, "1");
    }, HELLO_FOR_MS);
    return () => clearTimeout(timer);
  }, [hello, helloHeld]);

  // Going to /chat closes the bubble.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follows the route
    if (onChatPage) setOpen(false);
  }, [onChatPage]);

  if (!chat.enabled || onChatPage) return null;
  const { receptionist, visitor, token } = chat;
  const hint = pageHint(pathname);
  const fresh = !chat.shown.some((l) => l.role === "visitor") && !chat.busy && !chat.typing;

  function dismissHello() {
    setHello(false);
    sessionStorage.setItem(HELLO_SHOWN, "1");
  }

  function toggle() {
    dismissHello();
    if (!open) chat.wave(); // she waves with the greeting
    setOpen((o) => !o);
  }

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
            <div className="flex items-center">
              <Link to="/chat" aria-label={chat.voiceAvailable ? "Open the full chat, with voice" : "Open the full chat"} title="Full screen chat" className="rounded-full p-2 hover:bg-white/10">
                <Maximize2 className="size-4" aria-hidden />
              </Link>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 hover:bg-white/10">
                <X className="size-5" aria-hidden />
              </button>
            </div>
          </header>

          <ChatThread chat={chat} className="flex-1 px-4 pb-[4.5rem] pt-4" />
          {hint && fresh && (
            <div className="px-4 pb-2">
              <button
                type="button"
                onClick={() => void chat.send(hint.ask)}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-left text-xs text-ink-2 transition hover:border-brand-700 hover:text-brand-700"
              >
                {hint.ask}
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void chat.send();
            }}
            className="relative flex items-end gap-2 border-t border-line p-3"
          >
            {/* she sits on the text box: waves, watches you type, thinks, types her answer */}
            <span className="pointer-events-none absolute -top-[4.15rem] right-3">
              <Marshmallow size={72} mood={chat.mood} />
            </span>
            <label className="sr-only" htmlFor="chat-text">
              Your message
            </label>
            <textarea
              id="chat-text"
              ref={inputRef}
              value={chat.text}
              onChange={(e) => chat.onType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void chat.send();
                }
              }}
              rows={1}
              maxLength={1000}
              placeholder="Type a message…"
              className="input max-h-28 min-h-11 flex-1 resize-none !py-2.5 !text-base sm:!text-sm"
            />
            <button
              type="submit"
              disabled={chat.busy || Boolean(chat.typing) || !chat.text.trim()}
              aria-label="Send"
              className="btn-primary !size-11 shrink-0 !p-0 disabled:opacity-50"
            >
              <Send className="size-4" aria-hidden />
            </button>
          </form>
          <p className="px-4 pb-2 text-center text-[0.68rem] text-ink-3">
            {token && visitor ? (
              <button type="button" onClick={chat.restart} className="hover:text-ink">
                Not {visitor}? Start a new chat
              </button>
            ) : (
              <>
                {chat.receptionist} is an AI. By chatting you agree to our{" "}
                <Link to="/privacy" className="underline underline-offset-2 hover:text-ink">
                  Privacy Policy
                </Link>
                .
              </>
            )}
          </p>
        </section>
      )}

      {hello && !open && (
        <div
          role="status"
          onPointerEnter={() => setHelloHeld(true)}
          onPointerLeave={() => setHelloHeld(false)}
          onFocus={() => setHelloHeld(true)}
          onBlur={() => setHelloHeld(false)}
          className="aria-pop surface relative mr-2 max-w-[16rem] px-4 py-3 pr-9 text-sm text-ink shadow-lift sm:py-4"
        >
          <button type="button" onClick={toggle} className="text-left">
            {visitor ? (
              <>
                Welcome back, {visitor}! 👋 <span className="text-ink-2">Shall we carry on with our chat?</span>
              </>
            ) : (
              <>
                <span className="font-semibold">Hi! I&apos;m {receptionist} 👋</span>
                <span className="block text-ink-2 sm:hidden">Need a hand? Just ask.</span>
                <span className="mt-1 hidden text-ink-2 sm:block">{hint?.hello ?? "I'm the AI assistant here. Ask me anything about IFLEON, I'm happy to help."}</span>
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
