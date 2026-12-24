"use client";

import type { AriaChat } from "./useAriaChat";
import { useAriaVoice } from "./useAriaVoice";
import { useLiveVoice } from "./useLiveVoice";

/*
 * Voice mode for the chat pages: Gemini Live first (useLiveVoice.ts, quickest), and the recording
 * method (useAriaVoice.ts) when Live can't start, so voice keeps working either way.
 */
export function useVoice(chat: AriaChat) {
  const classic = useAriaVoice(chat);
  const live = useLiveVoice(chat, (opened) => void classic.start(opened));
  if (classic.on) return classic;
  return { ...live, problem: live.problem ?? classic.problem, supported: classic.supported };
}
