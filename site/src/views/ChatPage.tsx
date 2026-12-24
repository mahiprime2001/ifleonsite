"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Mic, PhoneOff, Send } from "lucide-react";
import { Link } from "@/lib/router";
import { Marshmallow, type Mood } from "../components/Marshmallow";
import { ChatThread } from "../components/aria/ChatThread";
import { useAriaChat, type AriaChat } from "../components/aria/useAriaChat";
import type { VoiceState } from "../components/aria/useAriaVoice";
import { useVoice } from "../components/aria/useVoice";

/*
 * ifleon.com/chat: the whole page is a chat with Aria, the front-desk marshmallow, with a voice mode
 * (talk to her like a phone call, in English, Telugu, Hindi or a mix; she answers aloud).
 * The same conversation as the corner bubble: the browser keeps it.
 *
 * On a computer she has a stage of her own beside the chat; on a phone the chat fills the screen
 * above the keyboard, and the stage opens over it during a voice call.
 * Beyond the chat's moods she listens, talks, gets happy when tapped or when a reply lands, and naps
 * when the page has been left alone for a minute.
 *
 * ChatRoom is the page itself, for any chat shaped like Aria's: the owner's private assistant
 * (PrivateChatPage.tsx, /my-assistant) uses it too, with its own words, a lock screen and its chat list.
 */

/* The words that differ between Aria's page and the private assistant's. */
export type RoomTexts = {
  suggestions: string[];
  online: string;
  subtitle: string;
  hint: string;
  placeholder: string;
  /* the line under the chat; null: the privacy note and "Not you? Start a new chat" (Aria's) */
  footnote: string | null;
  privacyNote: boolean;
};

const ARIA_TEXTS: RoomTexts = {
  suggestions: ["What does IFLEON do?", "How much does a website cost?", "నాకు ఒక మొబైల్ app కావాలి", "मुझे एक वेबसाइट चाहिए"],
  online: "Online · English · తెలుగు · हिंदी",
  subtitle: "IFLEON front desk · ask about services, pricing or your project",
  hint: "Talk in English, తెలుగు or हिंदी, or mix them. She answers out loud.",
  placeholder: "Type a message, in any language…",
  footnote: null,
  privacyNote: true,
};

/* Extras a room can add: a screen instead of the chat (e.g. the code), and controls in its header. */
export type RoomExtras = { gate?: ReactNode; tools?: ReactNode };
const HAPPY_MS = 1600;
const NAP_AFTER_MS = 60_000;

const VOICE_LABEL: Record<VoiceState, string> = {
  off: "",
  starting: "Getting the mic ready…",
  listening: "I'm listening…",
  hearing: "Mm-hm, go on…",
  sending: "Let me think…",
  speaking: "Speaking… tap to interrupt",
};

export default function ChatPage() {
  return <ChatRoom useChat={useAriaChat} texts={ARIA_TEXTS} />;
}

export function ChatRoom<T extends AriaChat>({
  useChat,
  texts,
  extras,
}: {
  useChat: (options: { onReply?: (reply: string) => void }) => T;
  texts: RoomTexts;
  extras?: (chat: T) => RoomExtras;
}) {
  const [happy, setHappy] = useState(false);
  const [napping, setNapping] = useState(false);
  const happyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const chat = useChat({
    // a little joy when her reply arrives
    onReply: () => cheer(),
  });
  const extra = extras?.(chat) ?? {};
  const voice = useVoice(chat);
  const [sheet, setSheet] = useState<{ top: number; height: number } | null>(null);
  const greeted = useRef(false);
  const { enabled, wave } = chat;

  function cheer() {
    setHappy(true);
    clearTimeout(happyTimer.current);
    happyTimer.current = setTimeout(() => setHappy(false), HAPPY_MS);
  }
  useEffect(() => () => clearTimeout(happyTimer.current), []);

  // She waves hello when the page opens.
  useEffect(() => {
    if (!enabled || greeted.current) return;
    greeted.current = true;
    wave();
  }, [enabled, wave]);

  // Naps after a quiet minute; anything at all wakes her.
  useEffect(() => {
    let timer = setTimeout(() => setNapping(true), NAP_AFTER_MS);
    const wake = () => {
      setNapping(false);
      clearTimeout(timer);
      timer = setTimeout(() => setNapping(true), NAP_AFTER_MS);
    };
    const events = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, wake));
    };
  }, []);

  // Phones and tablets: the page is a full-screen chat that follows the visible area (above the keyboard).
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 1023px)");
    const view = window.visualViewport;
    const update = () => setSheet(phone.matches && view ? { top: view.offsetTop, height: view.height } : null);
    const frame = requestAnimationFrame(update);
    view?.addEventListener("resize", update);
    view?.addEventListener("scroll", update);
    phone.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      view?.removeEventListener("resize", update);
      view?.removeEventListener("scroll", update);
      phone.removeEventListener("change", update);
    };
  }, []);
  const isSheet = sheet !== null;
  useEffect(() => {
    if (!isSheet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isSheet]);

  const busyVoice = voice.state === "sending" || voice.state === "speaking";
  const mood: Mood =
    voice.state === "listening" || voice.state === "hearing"
      ? "listen"
      : voice.state === "speaking"
        ? "talk"
        : voice.state === "sending"
          ? "think"
          : happy
            ? "happy"
            : chat.mood === "idle" && napping
              ? "sleep"
              : chat.mood;

  const status = voice.on
    ? VOICE_LABEL[voice.state]
    : chat.busy
      ? "Thinking…"
      : chat.typing
        ? "Typing…"
        : mood === "sleep"
          ? "Napping… tap me!"
          : texts.online;

  if (extra.gate) return extra.gate;
  if (chat.status && !chat.enabled) {
    return (
      <section className="shell flex min-h-[70vh] flex-col items-center justify-center pb-16 pt-32 text-center">
        <Marshmallow size={140} mood="sleep" />
        <h1 className="mt-6 font-serif text-4xl">Aria is away right now</h1>
        <p className="mt-3 max-w-md text-ink-2">
          The chat is switched off at the moment. Write to{" "}
          <a href="mailto:info@ifleon.com" className="underline underline-offset-4">
            info@ifleon.com
          </a>{" "}
          and the team will get back to you.
        </p>
        <Link to="/" className="btn-secondary mt-8">
          <ArrowLeft className="h-4 w-4" /> Back to the website
        </Link>
      </section>
    );
  }

  const started = chat.shown.some((l) => l.role === "visitor");
  const canTalk = chat.voiceAvailable && voice.supported;

  const talkButton = (big: boolean) =>
    voice.on ? (
      <button type="button" onClick={voice.end} className={`btn-secondary ${big ? "" : "!px-3 !py-2"} !border-red-200 !text-red-700 hover:!bg-red-50`}>
        <PhoneOff className="h-4 w-4" aria-hidden /> {big ? "End voice chat" : "End"}
      </button>
    ) : (
      <button type="button" onClick={() => void voice.start()} disabled={!chat.enabled} className={`btn-primary ${big ? "" : "!px-3 !py-2"}`}>
        <Mic className="h-4 w-4" aria-hidden /> {big ? `Talk to ${chat.receptionist}` : "Talk"}
      </button>
    );

  /* Her stage: big marshmallow, tap for a giggle, status, and the voice call controls. */
  const stage = (compact: boolean) => (
    <div className={`relative flex flex-col items-center justify-center text-center ${compact ? "py-6" : "h-full p-8"}`}>
      <button
        type="button"
        onClick={() => (voice.on ? voice.interrupt() : cheer())}
        aria-label={voice.state === "speaking" ? "Interrupt her" : voice.on ? "Done talking" : `Say hi to ${chat.receptionist}`}
        className="relative rounded-full outline-offset-8"
      >
        {/* a ring pulsing with the visitor's voice while she listens */}
        {voice.on && (
          <span
            aria-hidden
            className="absolute inset-0 -m-6 rounded-full bg-brand-300/25 transition-transform duration-100"
            style={{ transform: `scale(${1 + voice.level * 0.35})` }}
          />
        )}
        <span className={`relative block ${voice.state === "starting" ? "" : "aria-bob"}`}>
          <Marshmallow size={compact ? 150 : 230} mood={mood} />
        </span>
      </button>
      <p className="mt-6 font-serif text-3xl text-white">{chat.receptionist}</p>
      <p className="mt-1 min-h-5 text-sm text-brand-100/80" aria-live="polite">
        {status}
      </p>
      {voice.problem && <p className="mt-3 max-w-xs rounded-xl bg-white/10 px-3 py-2 text-xs text-white">{voice.problem}</p>}
      {canTalk && <div className="mt-6">{talkButton(true)}</div>}
      {canTalk && !voice.on && !compact && (
        <p className="mt-4 max-w-xs text-xs text-brand-100/60">{texts.hint}</p>
      )}
    </div>
  );

  const composer = (
    <div className="border-t border-line bg-white">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void chat.send();
        }}
        className="flex items-end gap-2 p-3"
      >
        <label className="sr-only" htmlFor="chat-page-text">
          Your message
        </label>
        <textarea
          id="chat-page-text"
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
          disabled={busyVoice}
          placeholder={voice.on ? "Or type here…" : isSheet ? `Message ${chat.receptionist}…` : texts.placeholder}
          className="input max-h-32 min-h-12 flex-1 resize-none !py-3 !text-base"
        />
        {canTalk && !voice.on && (
          <button type="button" onClick={() => void voice.start()} aria-label="Talk instead of typing" className="btn-secondary !size-12 shrink-0 !p-0">
            <Mic className="size-5" aria-hidden />
          </button>
        )}
        <button
          type="submit"
          disabled={chat.busy || Boolean(chat.typing) || !chat.text.trim()}
          aria-label="Send"
          className="btn-primary !size-12 shrink-0 !p-0 disabled:opacity-50"
        >
          <Send className="size-4" aria-hidden />
        </button>
      </form>
      {texts.privacyNote && (
        <p className="px-4 pb-2 text-center text-[0.68rem] text-ink-3">
          {chat.receptionist} is an AI and can make mistakes. By chatting you agree to our{" "}
          <Link to="/privacy" className="underline underline-offset-2 hover:text-ink">
            Privacy Policy
          </Link>
          .
        </p>
      )}
    </div>
  );

  const suggestions = !started && !voice.on && (
    <div className={`flex gap-2 bg-white px-4 pb-3 ${isSheet ? "overflow-x-auto [scrollbar-width:none]" : "flex-wrap"}`}>
      {texts.suggestions.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => void chat.send(s)}
          disabled={chat.busy || !chat.enabled}
          className="shrink-0 whitespace-nowrap rounded-full border border-line-strong bg-white px-3.5 py-1.5 text-sm text-ink-2 transition hover:border-brand-600/40 hover:text-ink"
        >
          {s}
        </button>
      ))}
    </div>
  );

  const footnote = (
    <p className="bg-white px-4 pb-2 text-center text-[0.7rem] text-ink-3">
      {texts.footnote !== null ? (
        texts.footnote
      ) : chat.token && chat.visitor ? (
        <button type="button" onClick={chat.restart} className="hover:text-ink">
          Not {chat.visitor}? Start a new chat
        </button>
      ) : (
        "Aria is an AI assistant. Your details are used only to get back to you."
      )}
    </p>
  );

  // Phones and tablets: one full-screen column.
  if (sheet) {
    return (
      <section
        aria-label={`Chat with ${chat.receptionist}`}
        className="fixed inset-x-0 z-[80] flex flex-col overflow-hidden bg-white"
        style={{ top: sheet.top, height: sheet.height }}
      >
        <header className="flex items-center gap-3 bg-brand-900 px-3 py-2.5 text-white">
          <Link to="/" aria-label="Back to the website" className="rounded-full p-2 hover:bg-white/10">
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={cheer}
            aria-label={`Say hi to ${chat.receptionist}`}
            className="relative flex size-11 items-center justify-center rounded-full bg-white/10"
          >
            <Marshmallow size={40} still />
            <span aria-hidden className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-900" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-sans text-base font-semibold leading-tight text-white">{chat.receptionist}</h1>
            <p className="truncate text-xs text-white/70">{status}</p>
          </div>
          {extra.tools}
          {canTalk && !voice.on && talkButton(false)}
        </header>
        {voice.on && <div className="bg-brand-900">{stage(true)}</div>}
        {!voice.on && voice.problem && <p className="bg-amber-50 px-4 py-2 text-xs text-amber-800">{voice.problem}</p>}
        <ChatThread chat={chat} large className={`flex-1 bg-white px-4 pt-4 ${voice.on ? "pb-4" : "pb-24"}`} />
        <div className="relative">
          {/* she sits on top of the message area, so every mood shows at a good size */}
          {!voice.on && (
            <button type="button" onClick={cheer} aria-label={`Say hi to ${chat.receptionist}`} className="absolute -top-[5.4rem] right-3 z-10 rounded-full">
              <Marshmallow size={92} mood={mood} />
            </button>
          )}
          {suggestions}
          {composer}
        </div>
        {footnote}
      </section>
    );
  }

  // Computers: her stage beside the chat.
  return (
    <section aria-label={`Chat with ${chat.receptionist}`} className="shell pb-10 pt-28">
      <div className="grid h-[calc(100dvh-9.5rem)] min-h-[36rem] grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-5">
        <div className="overflow-hidden rounded-[1.75rem] bg-brand-900 shadow-lift">{stage(false)}</div>
        <div className="surface flex min-h-0 flex-col overflow-hidden shadow-lift">
          <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h1 className="font-serif text-2xl leading-none">Chat with {chat.receptionist}</h1>
              <p className="mt-1 text-xs text-ink-3">{texts.subtitle}</p>
            </div>
            {extra.tools ?? (
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-3">
                <span aria-hidden className="size-2 rounded-full bg-emerald-500" /> Online
              </span>
            )}
          </header>
          <ChatThread chat={chat} large className="min-h-0 flex-1 px-5 pb-4 pt-5" />
          {suggestions}
          {composer}
          {footnote}
        </div>
      </div>
    </section>
  );
}
