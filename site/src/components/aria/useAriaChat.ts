"use client";

import { useEffect, useRef, useState } from "react";
import { setOutfit, type Mood } from "../Marshmallow";
import { burstConfetti } from "./confetti";

/*
 * Aria's chat, shared by the corner bubble (ChatWidget.tsx) and the full page (/chat): whether the
 * chat is on, the conversation (the browser keeps its token, so the bubble and the page continue the
 * same chat), sending, her letter-by-letter typing, and her mood for the marshmallow.
 *
 * Like a real receptionist she asks the visitor's name and an email or phone before helping; the
 * dashboard decides what to say.
 */

export type Line = { role: "visitor" | "bot"; content: string };
/* Open times for a free call, grouped by day (India time), when Aria offers one. */
export type SlotDay = { day: string; slots: { at: string; time: string }[] };
/* Projects Aria mentions, shown as cards under her reply. */
export type ProjectCard = { slug: string; title: string; summary: string; category: string; downloads: boolean };
/* outfit: what the marshmallow wears today (a festival), or null; confetti: a burst when a call is booked. */
export type Status = { enabled: boolean; name?: string; greeting?: string; voice?: boolean; outfit?: string | null; confetti?: boolean };
type Result<T> = Partial<T> & { ok: boolean; error?: string };
/* A one-use pass for Gemini Live and the setup to send with it (dashboard lib/live-voice.ts). */
export type LivePass = { token: string; setup: object };

const STORE = "ifleon-chat";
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

export function useAriaChat({ onReply }: { onReply?: (reply: string) => void } = {}) {
  /* null while loading; enabled: false when the chat is switched off on the dashboard. */
  const [status, setStatus] = useState<Status | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [visitor, setVisitor] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waving, setWaving] = useState(false);
  const [looking, setLooking] = useState(false);
  /* The reply being typed out: the whole text and how much of it shows. */
  const [typing, setTyping] = useState<{ text: string; shown: number } | null>(null);
  const [slots, setSlots] = useState<SlotDay[] | null>(null);
  const [cards, setCards] = useState<ProjectCard[] | null>(null);
  const lookTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const replyHandler = useRef(onReply);
  /* The token as of now, for calls made right after a chat starts (state is a render behind). */
  const tokenRef = useRef<string | null>(null);
  useEffect(() => {
    replyHandler.current = onReply;
    tokenRef.current = token;
  });

  // Is the chat on? And is there an earlier chat in this browser to continue?
  useEffect(() => {
    let stop = false;
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json() as Promise<Status>)
      .then(async (s) => {
        if (stop) return;
        setStatus(s.enabled ? s : { enabled: false });
        if (!s.enabled) return;
        setOutfit(s.outfit);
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
      .catch(() => {
        if (!stop) setStatus({ enabled: false });
      });
    return () => {
      stop = true;
    };
  }, []);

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

  const receptionist = status?.name || "IFLEON";
  const mood: Mood = typing ? "type" : busy ? "think" : looking ? "look" : waving ? "wave" : "idle";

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
    tokenRef.current = result.token;
    setToken(result.token);
    // The greeting was shown before the chat existed; keep it as the chat's first line.
    setLines((l) => [{ role: "bot", content: status?.greeting ?? "" }, ...l]);
    return result.token;
  }

  /* Sends what's in the text box, or `message` (a suggestion tapped, or words spoken). */
  async function send(message?: string) {
    const said = (message ?? text).trim();
    if (!said || busy || typing) return null;
    if (message === undefined) setText("");
    return deliver(said);
  }

  /* Live voice (useLiveVoice.ts): words Gemini heard. Returns her reply for Live to say, or null. */
  async function sendHeard(said: string) {
    if (busy) return null;
    if (typing) {
      // she's still typing the last answer: show it whole and move on
      const last = typing.text;
      setLines((l) => [...l, { role: "bot", content: last }]);
      setTyping(null);
    }
    return deliver(said);
  }

  async function deliver(said: string): Promise<string | null> {
    setError(null);
    setLooking(false);
    setWaving(false);
    setSlots(null);
    setCards(null);
    setLines((l) => [...l, { role: "visitor", content: said }]);
    setBusy(true);
    const chat = await ensureChat();
    if (!chat) {
      setBusy(false);
      return null;
    }
    // The page they're on, so "how much is this?" on a project page makes sense to her.
    const page = window.location.pathname;
    const result = await call<{ reply: string; name: string; slots?: SlotDay[]; projects?: ProjectCard[] }>({ action: "send", token: chat, text: said, page });
    setBusy(false);
    if (result.ok && result.reply) {
      if (result.name) setVisitor(result.name);
      if (result.slots?.length) setSlots(result.slots);
      if (result.projects?.length) setCards(result.projects);
      replyHandler.current?.(result.reply);
      if (reducedMotion()) setLines((l) => [...l, { role: "bot", content: result.reply! }]);
      else setTyping({ text: result.reply, shown: 0 });
      return result.reply;
    }
    if (result.error?.includes("start again")) restart();
    setError(result.error ?? "Something went wrong.");
    return null;
  }

  /* A one-use pass for Gemini Live voice (useLiveVoice.ts), or null if Live isn't available. */
  async function livePass(): Promise<LivePass | null> {
    const chat = await ensureChat();
    if (!chat) return null;
    const result = await call<LivePass>({ action: "live", token: chat });
    return result.ok && result.token && result.setup ? { token: result.token, setup: result.setup } : null;
  }

  /*
   * Voice: the visitor's recording (base64 WAV) goes in; what she heard and her reply come back,
   * like a typed message. Returns the reply, or null (the error is shown).
   */
  async function sendVoice(audio: string): Promise<string | null> {
    if (busy || typing) return null;
    setError(null);
    setWaving(false);
    setSlots(null);
    setCards(null);
    setBusy(true);
    const chat = await ensureChat();
    if (!chat) {
      setBusy(false);
      return null;
    }
    const result = await call<{ heard: string; reply: string; name: string; slots?: SlotDay[]; projects?: ProjectCard[] }>({ action: "voice", token: chat, audio });
    setBusy(false);
    if (result.ok && result.reply) {
      if (result.name) setVisitor(result.name);
      if (result.slots?.length) setSlots(result.slots);
      if (result.projects?.length) setCards(result.projects);
      setLines((l) => [...l, { role: "visitor", content: result.heard ?? "🎤" }]);
      replyHandler.current?.(result.reply);
      if (reducedMotion()) setLines((l) => [...l, { role: "bot", content: result.reply! }]);
      else setTyping({ text: result.reply, shown: 0 });
      return result.reply;
    }
    if (result.error?.includes("start again")) restart();
    setError(result.error ?? "Something went wrong.");
    return null;
  }

  /* The visitor picked a call time: the team is asked to confirm it (nothing is booked until they do). */
  async function book(at: string, label: string) {
    const chat = tokenRef.current;
    if (!chat || busy || typing) return;
    setError(null);
    setSlots(null);
    setLines((l) => [...l, { role: "visitor", content: `I'd like a call on ${label}.` }]);
    setBusy(true);
    const result = await call<{ reply: string }>({ action: "book", token: chat, at });
    setBusy(false);
    if (result.ok && result.reply) {
      if (status?.confetti !== false && !reducedMotion()) burstConfetti();
      replyHandler.current?.(result.reply);
      if (reducedMotion()) setLines((l) => [...l, { role: "bot", content: result.reply! }]);
      else setTyping({ text: result.reply, shown: 0 });
      return;
    }
    setError(result.error ?? "Something went wrong.");
  }

  /* Her latest reply as streamed speech (raw 16-bit PCM pieces), or null if voice isn't available. */
  async function streamSpeech(signal?: AbortSignal): Promise<{ body: ReadableStream<Uint8Array>; rate: number } | null> {
    if (!tokenRef.current) return null;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "speak", token: tokenRef.current, stream: true }),
        signal,
      });
      if (!res.ok || !res.body || !res.headers.get("content-type")?.startsWith("application/octet-stream")) return null;
      return { body: res.body, rate: Number(res.headers.get("x-sample-rate")) || 24_000 };
    } catch {
      return null;
    }
  }

  function restart() {
    localStorage.removeItem(STORE);
    setToken(null);
    setVisitor("");
    setLines([]);
    setTyping(null);
    setSlots(null);
    setCards(null);
    setError(null);
  }

  // Before the chat starts, the greeting is shown from the settings; after, it's the chat's own first line.
  const shown: Line[] = token ? lines : [{ role: "bot", content: status?.greeting ?? "" }, ...lines];

  return {
    status,
    enabled: !!status?.enabled,
    voiceAvailable: !!status?.voice,
    receptionist,
    token,
    visitor,
    shown,
    text,
    busy,
    error,
    typing,
    mood,
    wave: () => setWaving(true),
    stopWaving: () => setWaving(false),
    onType,
    send,
    sendHeard,
    sendVoice,
    livePass,
    slots,
    closeSlots: () => setSlots(null),
    cards,
    book,
    streamSpeech,
    restart,
    /* Only the private assistant asks to confirm a job (usePrivateChat.ts); Aria never does. */
    confirm: null as { label: string } | null,
    answerConfirm: async (yes: boolean): Promise<void> => void yes,
  };
}

export type AriaChat = ReturnType<typeof useAriaChat>;
