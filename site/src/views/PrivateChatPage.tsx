"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, History, Lock, Plus, Trash2 } from "lucide-react";
import { Link } from "@/lib/router";
import { Marshmallow } from "../components/Marshmallow";
import { TodayPanel } from "../components/aria/TodayPanel";
import { usePrivateChat, type PrivateChat } from "../components/aria/usePrivateChat";
import { ChatRoom, type RoomTexts } from "./ChatPage";

/*
 * ifleon.com/my-assistant: the owner's private assistant, the same chat as /chat (typing or talking),
 * behind the secret code set on the dashboard (AI assistant → Private chat). Not linked anywhere and
 * not indexed. The chats are saved: the Chats menu reopens or deletes them. Today shows new enquiries,
 * calls and shortcuts (TodayPanel.tsx).
 */

const TEXTS: RoomTexts = {
  suggestions: ["What can you do?", "How are the websites doing?", "Show my notes", "Help me write a LinkedIn post"],
  online: "Private · only you",
  subtitle: "Your own assistant · chats are saved",
  hint: "Talk in any language, or mix them. It answers out loud.",
  placeholder: "Ask anything…",
  footnote: "Private: only someone with your secret code can open this page.",
  privacyNote: false,
};

export default function PrivateChatPage() {
  return (
    <ChatRoom
      useChat={usePrivateChat}
      texts={TEXTS}
      extras={(chat) => ({
        gate: !chat.ready ? <Waiting /> : !chat.pageOn ? <Unavailable /> : chat.locked ? <CodeGate chat={chat} /> : undefined,
        tools: (
          <div className="flex items-center gap-2">
            <TodayPanel chat={chat} />
            <ChatsMenu chat={chat} />
          </div>
        ),
      })}
    />
  );
}

function Waiting() {
  return <section className="shell min-h-[70vh] pt-32" aria-busy />;
}

function Unavailable() {
  return (
    <section className="shell flex min-h-[70vh] flex-col items-center justify-center pb-16 pt-32 text-center">
      <Marshmallow size={120} mood="sleep" />
      <h1 className="mt-6 font-serif text-3xl">This page isn&apos;t available</h1>
      <Link to="/" className="btn-secondary mt-8">
        <ArrowLeft className="h-4 w-4" /> Back to the website
      </Link>
    </section>
  );
}

function CodeGate({ chat }: { chat: PrivateChat }) {
  const [code, setCode] = useState("");
  return (
    <section className="shell flex min-h-[70vh] flex-col items-center justify-center pb-16 pt-32 text-center">
      <Marshmallow size={120} mood={chat.busy ? "think" : "idle"} />
      <h1 className="mt-6 font-serif text-3xl">Private assistant</h1>
      <p className="mt-2 text-ink-2">Enter your secret code to open it.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) void chat.unlock(code).then(() => setCode(""));
        }}
        className="mt-6 flex w-full max-w-sm flex-col gap-3"
      >
        <label className="sr-only" htmlFor="private-code">
          Secret code
        </label>
        <input
          id="private-code"
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="current-password"
          autoFocus
          maxLength={200}
          placeholder="Secret code"
          className="input !text-base"
        />
        <button type="submit" disabled={chat.busy || !code.trim()} className="btn-primary">
          <Lock className="h-4 w-4" aria-hidden /> {chat.busy ? "Checking…" : "Open"}
        </button>
        {chat.error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {chat.error}
          </p>
        )}
      </form>
    </section>
  );
}

/* The saved chats: open one, delete one, start a new one, or lock the page on this device. */
function ChatsMenu({ chat }: { chat: PrivateChat }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 py-1.5 text-sm text-ink hover:border-brand-600/40"
      >
        <History className="size-4" aria-hidden /> <span className="sr-only min-[420px]:not-sr-only">Chats</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-[90] mt-2 w-[min(20rem,85vw)] rounded-2xl border border-line bg-white p-2 text-left text-ink shadow-lift">
          <button
            type="button"
            onClick={() => {
              chat.newChat();
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-paper"
          >
            <Plus className="size-4" aria-hidden /> New chat
          </button>
          <ul className="max-h-72 overflow-y-auto">
            {chat.chats.length === 0 && <li className="px-3 py-2 text-sm text-ink-3">No saved chats yet.</li>}
            {chat.chats.map((c) => (
              <li key={c.id} className={`group flex items-center rounded-xl ${c.id === chat.chatId ? "bg-brand-50" : "hover:bg-paper"}`}>
                <button
                  type="button"
                  onClick={() => {
                    void chat.openChat(c.id);
                    setOpen(false);
                  }}
                  className="min-w-0 flex-1 px-3 py-2 text-left"
                >
                  <span className="block truncate text-sm">{c.title}</span>
                  <span className="block text-[0.7rem] text-ink-3">
                    {new Date(c.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete "${c.title}"?`)) void chat.removeChat(c.id);
                  }}
                  aria-label={`Delete ${c.title}`}
                  className="mr-1 rounded-full p-2 text-ink-3 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              chat.lock();
              setOpen(false);
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-line px-3 py-2 text-sm text-ink-2 hover:bg-paper"
          >
            <Lock className="size-4" aria-hidden /> Lock on this device
          </button>
        </div>
      )}
    </div>
  );
}
