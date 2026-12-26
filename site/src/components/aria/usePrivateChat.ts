"use client";

import { useEffect, useRef, useState } from "react";
import type { Mood } from "../Marshmallow";
import type { AriaChat, Line, LivePass } from "./useAriaChat";

/*
 * The owner's private assistant (/my-assistant): the same chat as Aria's (ChatThread, the stage, voice
 * mode), so this returns everything AriaChat has, plus the secret-code lock, the list of saved chats
 * and Confirm / Cancel for jobs that change something. The dashboard keeps the chats and checks the
 * pass on every request (dashboard/src/app/api/public/private-chat).
 */

type Status = { enabled: boolean; name?: string; voice?: boolean };
export type OwnerCall = { id: number; name: string; when: string; today: boolean; past: boolean; status: "pending" | "confirmed"; by: "phone" | "link" };
export type OwnerEnquiry = { id: number; name: string; subject: string; preview: string; at: string };
export type OwnerToday = { enquiries: OwnerEnquiry[]; enquiryCount: number; calls: OwnerCall[] };
export type ChatSummary = { id: number; title: string; at: string };
type Result<T> = Partial<T> & { ok: boolean; error?: string };

const PASS_KEY = "ifleon-private-pass";
const LOOK_MS = 1200;
const TYPE_MAX_MS = 1800;
const TYPE_STEP_MS = 16;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function usePrivateChat({ onReply }: { onReply?: (reply: string) => void } = {}) {
  const [status, setStatus] = useState<Status | null>(null);
  const [pass, setPass] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [chatId, setChatId] = useState<number | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);
  const [waving, setWaving] = useState(false);
  const [typing, setTyping] = useState<{ text: string; shown: number } | null>(null);
  const [confirm, setConfirm] = useState<{ key: string; label: string } | null>(null);
  /* The Today panel (TodayPanel.tsx); null until loaded. */
  const [today, setToday] = useState<OwnerToday | null>(null);
  const [todayBusy, setTodayBusy] = useState(false);
  const [todayNote, setTodayNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const lookTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const replyHandler = useRef(onReply);
  const passRef = useRef<string | null>(null);
  const chatRef = useRef<number | null>(null);
  useEffect(() => {
    replyHandler.current = onReply;
    passRef.current = pass;
    chatRef.current = chatId;
  });

  function lock(message?: string) {
    localStorage.removeItem(PASS_KEY);
    passRef.current = null;
    setPass(null);
    setChats([]);
    setChatId(null);
    setLines([]);
    setConfirm(null);
    setToday(null);
    setTodayNote(null);
    if (message) setError(message);
  }

  async function call<T>(body: object): Promise<Result<T>> {
    try {
      const res = await fetch("/api/private-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, pass: passRef.current }),
      });
      const result = (await res.json()) as Result<T>;
      if (res.status === 401 && passRef.current) lock(result.error ?? "Please enter the code again.");
      return result;
    } catch {
      return { ok: false, error: "Something went wrong. Please check your connection and try again." } as Result<T>;
    }
  }

  async function loadChats() {
    const result = await call<{ chats: ChatSummary[] }>({ action: "chats" });
    if (result.ok && result.chats) setChats(result.chats);
  }

  async function loadToday() {
    setTodayNote(null);
    setTodayBusy(true);
    const result = await call<{ today: OwnerToday }>({ action: "today" });
    setTodayBusy(false);
    // Locked while it was loading: show nothing.
    if (!passRef.current) return;
    if (result.ok && result.today) setToday(result.today);
    else setTodayNote({ text: "Couldn't load your day. Try the refresh button.", bad: true });
  }

  async function answerCall(id: number, yes: boolean) {
    setTodayBusy(true);
    const result = await call({ action: "call", id, yes });
    await loadToday();
    if (!passRef.current) return;
    setTodayNote(
      result.ok
        ? { text: `${yes ? "Confirmed." : "Asked them for another time."} Telegram has the details, and says if the email couldn't be sent.` }
        : { text: result.error ?? "Something went wrong.", bad: true },
    );
  }

  async function enquirySeen(id: number) {
    setTodayBusy(true);
    const result = await call({ action: "seen", id });
    await loadToday();
    if (!result.ok && passRef.current) setTodayNote({ text: result.error ?? "Something went wrong.", bad: true });
  }

  // Is the page on? And is there a pass from earlier in this browser?
  useEffect(() => {
    let stop = false;
    fetch("/api/private-chat", { cache: "no-store" })
      .then((r) => r.json() as Promise<Status>)
      .then((s) => {
        if (stop) return;
        setStatus(s.enabled ? s : { enabled: false });
        const saved = localStorage.getItem(PASS_KEY);
        if (s.enabled && saved) {
          passRef.current = saved;
          setPass(saved);
          void loadChats();
          void loadToday();
        }
      })
      .catch(() => !stop && setStatus({ enabled: false }));
    return () => {
      stop = true;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Type the answer out, then add it to the chat.
  useEffect(() => {
    if (!typing) return;
    const step = Math.max(1, Math.ceil(typing.text.length / (TYPE_MAX_MS / TYPE_STEP_MS)));
    const timer = setTimeout(() => {
      const shown = typing.shown + step;
      if (shown < typing.text.length) return setTyping({ ...typing, shown });
      setLines((l) => [...l, { role: "bot", content: typing.text }]);
      setTyping(null);
    }, TYPE_STEP_MS);
    return () => clearTimeout(timer);
  }, [typing]);

  useEffect(() => {
    if (!waving) return;
    const timer = setTimeout(() => setWaving(false), 3000);
    return () => clearTimeout(timer);
  }, [waving]);
  useEffect(() => () => clearTimeout(lookTimer.current), []);

  const receptionist = status?.name || "Assistant";
  const mood: Mood = typing ? "type" : busy ? "think" : looking ? "look" : waving ? "wave" : "idle";

  function showReply(reply: string) {
    replyHandler.current?.(reply);
    if (reducedMotion()) setLines((l) => [...l, { role: "bot", content: reply }]);
    else setTyping({ text: reply, shown: 0 });
  }

  function onType(value: string) {
    setText(value);
    setLooking(true);
    clearTimeout(lookTimer.current);
    lookTimer.current = setTimeout(() => setLooking(false), LOOK_MS);
  }

  type Answer = { chat: { id: number; title: string }; reply: string; confirm?: { key: string; label: string } };
  function took(result: Result<Answer>) {
    if (!result.ok || !result.reply || !result.chat) return false;
    const chat = result.chat;
    chatRef.current = chat.id;
    setChatId(chat.id);
    setChats((list) => [{ id: chat.id, title: chat.title, at: new Date().toISOString() }, ...list.filter((c) => c.id !== chat.id)]);
    setConfirm(result.confirm ?? null);
    showReply(result.reply);
    return true;
  }

  async function send(message?: string) {
    const said = (message ?? text).trim();
    if (!said || busy || typing || !passRef.current) return null;
    if (message === undefined) setText("");
    return deliver(said);
  }

  /* Live voice (useLiveVoice.ts): words Gemini heard. Returns the reply for Live to say, or null. */
  async function sendHeard(said: string) {
    if (busy || !passRef.current) return null;
    if (typing) {
      const last = typing.text;
      setLines((l) => [...l, { role: "bot", content: last }]);
      setTyping(null);
    }
    return deliver(said);
  }

  async function deliver(said: string): Promise<string | null> {
    setError(null);
    setConfirm(null);
    setLooking(false);
    setWaving(false);
    setLines((l) => [...l, { role: "visitor", content: said }]);
    setBusy(true);
    const result = await call<Answer>({ action: "send", id: chatRef.current, text: said });
    setBusy(false);
    if (took(result)) return result.reply ?? null;
    setError(result.error ?? "Something went wrong.");
    return null;
  }

  async function livePass(): Promise<LivePass | null> {
    if (!passRef.current) return null;
    const result = await call<LivePass>({ action: "live" });
    return result.ok && result.token && result.setup ? { token: result.token, setup: result.setup } : null;
  }

  async function sendVoice(audio: string): Promise<string | null> {
    if (busy || typing || !passRef.current) return null;
    setError(null);
    setConfirm(null);
    setBusy(true);
    const result = await call<Answer & { heard: string }>({ action: "voice", id: chatRef.current, audio });
    setBusy(false);
    if (result.ok && result.reply) {
      setLines((l) => [...l, { role: "visitor", content: result.heard ?? "🎤" }]);
      took(result);
      return result.reply;
    }
    setError(result.error ?? "Something went wrong.");
    return null;
  }

  async function streamSpeech(signal?: AbortSignal): Promise<{ body: ReadableStream<Uint8Array>; rate: number } | null> {
    if (!passRef.current || !chatRef.current) return null;
    try {
      const res = await fetch("/api/private-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "speak", pass: passRef.current, id: chatRef.current }),
        signal,
      });
      if (!res.ok || !res.body || !res.headers.get("content-type")?.startsWith("application/octet-stream")) return null;
      return { body: res.body, rate: Number(res.headers.get("x-sample-rate")) || 24_000 };
    } catch {
      return null;
    }
  }

  async function answerConfirm(yes: boolean) {
    const waiting = confirm;
    if (!waiting || busy) return;
    setConfirm(null);
    setLines((l) => [...l, { role: "visitor", content: yes ? `✅ ${waiting.label}` : "Cancel" }]);
    setBusy(true);
    const result = await call<{ reply: string }>({ action: "confirm", key: waiting.key, yes });
    setBusy(false);
    if (result.ok && result.reply) showReply(result.reply);
    else setError(result.error ?? "Something went wrong.");
  }

  async function unlock(code: string) {
    setError(null);
    setBusy(true);
    const result = await call<{ pass: string }>({ action: "unlock", code });
    setBusy(false);
    if (!result.ok || !result.pass) return setError(result.error ?? "Something went wrong.");
    localStorage.setItem(PASS_KEY, result.pass);
    passRef.current = result.pass;
    setPass(result.pass);
    setWaving(true);
    void loadChats();
    void loadToday();
  }

  function newChat() {
    chatRef.current = null;
    setChatId(null);
    setLines([]);
    setTyping(null);
    setConfirm(null);
    setError(null);
  }

  async function openChat(id: number) {
    if (busy) return;
    setError(null);
    setConfirm(null);
    setTyping(null);
    setBusy(true);
    const result = await call<{ id: number; messages: { role: "user" | "assistant"; content: string }[] }>({ action: "open", id });
    setBusy(false);
    if (!result.ok || !result.messages) return setError(result.error ?? "Couldn't open that chat.");
    chatRef.current = id;
    setChatId(id);
    setLines(result.messages.map((m) => ({ role: m.role === "user" ? "visitor" : "bot", content: m.content })));
  }

  async function removeChat(id: number) {
    const result = await call({ action: "remove", id });
    if (!result.ok) return setError(result.error ?? "Couldn't delete that chat.");
    setChats((list) => list.filter((c) => c.id !== id));
    if (chatRef.current === id) newChat();
  }

  const greeting = `Hi! I'm ${receptionist}, your own assistant. Ask me anything, or say "what can you do?"`;
  const shown: Line[] = [{ role: "bot", content: greeting }, ...lines];

  const chat: AriaChat = {
    status: status ? { enabled: status.enabled, name: status.name, voice: status.voice } : null,
    enabled: !!status?.enabled && !!pass,
    voiceAvailable: !!status?.voice,
    receptionist,
    token: chatId ? String(chatId) : null,
    visitor: "",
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
    sendVoice,
    sendHeard,
    livePass,
    slots: null,
    closeSlots: () => {},
    cards: null,
    book: async () => {},
    streamSpeech,
    restart: newChat,
    confirm,
    answerConfirm,
  };
  return { ...chat, locked: !pass, ready: status !== null, pageOn: !!status?.enabled, chats, chatId, unlock, newChat, openChat, removeChat, lock: () => lock(), today, todayBusy, todayNote, loadToday, answerCall, enquirySeen };
}

export type PrivateChat = ReturnType<typeof usePrivateChat>;
