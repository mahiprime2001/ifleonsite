"use client";

import { useEffect, useRef, useState } from "react";
import type { AriaChat, LivePass } from "./useAriaChat";
import { MIC, type VoiceState } from "./useAriaVoice";

/*
 * Live voice: the browser streams the mic straight to Gemini's Live API (with a one-use pass from the
 * dashboard, lib/live-voice.ts) and plays her voice as it streams back. Gemini notices when the visitor
 * stops talking and calls its "reply" tool with their words; those go through the normal chat (same
 * rules, limits and history as typing) and Gemini says the answer. No recording to upload and no
 * separate speech step, so she answers much sooner.
 *
 * While she speaks the mic sends silence (so her own voice from the speakers can't cut her off); a
 * tap interrupts her. If Live can't start, onFail gets the sound and mic already opened, and the
 * recording method (useAriaVoice.ts) carries on with them.
 */

const WS =
  "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";
const IN_RATE = 16_000;
const OUT_RATE = 24_000;
const SETUP_MS = 8_000;
/* Nothing heard for this long: say why (muted mic, or very quiet). */
const IDLE_MS = 12_000;
const SILENT_MIC = 0.003;
/* After she stops, a moment before the mic counts again (the speakers' echo dies away). */
const TAIL_MS = 300;

type Opened = { ctx: AudioContext; stream: MediaStream };
type FunctionCall = { id: string; name: string; args?: { said?: unknown } };
type ServerMessage = {
  setupComplete?: object;
  toolCall?: { functionCalls?: FunctionCall[] };
  serverContent?: {
    interrupted?: boolean;
    turnComplete?: boolean;
    inputTranscription?: { text?: string };
    modelTurn?: { parts?: { inlineData?: { data?: string } }[] };
  };
};

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/* The mic's samples (at the AudioContext's rate) → 16 kHz 16-bit PCM, as base64. Silence when muted. */
function micChunk(input: Float32Array, rate: number, silent: boolean) {
  const ratio = rate / IN_RATE;
  const out = new Int16Array(Math.floor(input.length / ratio));
  if (!silent) {
    for (let i = 0; i < out.length; i++) {
      const from = Math.floor(i * ratio);
      const to = Math.max(from + 1, Math.floor((i + 1) * ratio));
      let sum = 0;
      for (let j = from; j < to; j++) sum += input[j];
      const x = Math.max(-1, Math.min(1, sum / (to - from)));
      out[i] = x < 0 ? x * 0x8000 : x * 0x7fff;
    }
  }
  return toBase64(new Uint8Array(out.buffer));
}

export function useLiveVoice(chat: AriaChat, onFail: (opened: Opened) => void) {
  const [state, setState] = useState<VoiceState>("off");
  const [level, setLevel] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const live = useRef({
    on: false,
    /* Live failed once on this page: go straight to the recording method from then on. */
    broken: false,
    ws: null as WebSocket | null,
    ctx: null as AudioContext | null,
    stream: null as MediaStream | null,
    node: null as ScriptProcessorNode | null,
    sources: [] as AudioBufferSourceNode[],
    at: 0,
    /* Mic sends silence: she's speaking, or her answer is on its way. */
    muted: false,
    waiting: false,
    turnDone: false,
    /* Tapped to stop her: drop the rest of this answer's sound. */
    dropping: false,
    unmuteTimer: 0 as ReturnType<typeof setTimeout> | 0,
    heardAt: 0,
    peak: 0,
  });
  const stateRef = useRef<VoiceState>("off");
  const chatRef = useRef(chat);
  const failRef = useRef(onFail);
  useEffect(() => {
    chatRef.current = chat;
    failRef.current = onFail;
  });

  function show(next: VoiceState) {
    stateRef.current = next;
    setState(next);
  }

  function send(message: object) {
    const ws = live.current.ws;
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
  }

  function stopAudio() {
    const l = live.current;
    for (const source of l.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // never started
      }
    }
    l.sources = [];
    l.at = 0;
  }

  /* Back to listening once she's said everything (and the echo has died away). */
  function maybeListen() {
    const l = live.current;
    if (!l.on || l.waiting || l.sources.length || !l.turnDone) return;
    if (l.unmuteTimer) clearTimeout(l.unmuteTimer);
    l.unmuteTimer = setTimeout(() => {
      l.unmuteTimer = 0;
      if (!l.on || l.waiting || l.sources.length) return;
      l.muted = false;
      l.heardAt = performance.now();
      l.peak = 0;
      show("listening");
    }, TAIL_MS);
  }

  function play(data: string) {
    const l = live.current;
    const ctx = l.ctx;
    if (!ctx || l.dropping) return;
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const pcm = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
    if (!pcm.length) return;
    const buffer = ctx.createBuffer(1, pcm.length, OUT_RATE);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 0x8000;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    // a little head start on the first piece so a slow network doesn't make her stutter
    l.at = Math.max(l.at, ctx.currentTime + (l.sources.length ? 0.02 : 0.12));
    source.start(l.at);
    l.at += buffer.duration;
    l.sources.push(source);
    source.onended = () => {
      l.sources = l.sources.filter((s) => s !== source);
      maybeListen();
    };
    l.muted = true;
    if (stateRef.current !== "speaking") show("speaking");
  }

  /* Gemini heard the visitor out: their words go through the normal chat, the answer goes back to say. */
  async function answer(calls: FunctionCall[]) {
    const l = live.current;
    const responses = [];
    for (const call of calls) {
      if (call.name !== "reply") {
        responses.push({ id: call.id, name: call.name, response: { error: "Unknown tool." } });
        continue;
      }
      const said = typeof call.args?.said === "string" ? call.args.said.trim() : "";
      l.waiting = true;
      l.muted = true;
      l.dropping = false;
      l.turnDone = false;
      show("sending");
      const reply = said ? await chatRef.current.sendHeard(said) : null;
      responses.push({
        id: call.id,
        name: call.name,
        response: reply
          ? { result: reply }
          : { error: said ? "Sorry, something went wrong. Please try again, or type your message." : "Sorry, I didn't catch that. Could you say it again?" },
      });
    }
    if (!l.on) return;
    l.waiting = false;
    send({ toolResponse: { functionResponses: responses } });
  }

  function onMessage(msg: ServerMessage) {
    const l = live.current;
    if (msg.toolCall?.functionCalls?.length) void answer(msg.toolCall.functionCalls);
    const content = msg.serverContent;
    if (!content) return;
    if (content.interrupted) stopAudio();
    if (content.inputTranscription?.text && !l.muted) {
      l.heardAt = performance.now();
      setProblem(null);
      if (stateRef.current === "listening") show("hearing");
    }
    for (const part of content.modelTurn?.parts ?? []) if (part.inlineData?.data) play(part.inlineData.data);
    if (content.turnComplete) {
      l.dropping = false;
      l.turnDone = true;
      maybeListen();
    }
  }

  /* Opens a Live session with a fresh pass. Resolves true once Gemini is ready to listen. */
  async function connect(): Promise<boolean> {
    const l = live.current;
    const pass: LivePass | null = await chatRef.current.livePass();
    if (!pass || !l.on) return false;
    return new Promise((resolve) => {
      let ready = false;
      const ws = new WebSocket(`${WS}?access_token=${encodeURIComponent(pass.token)}`);
      ws.binaryType = "arraybuffer";
      const timer = setTimeout(() => {
        if (!ready) {
          ws.close();
          resolve(false);
        }
      }, SETUP_MS);
      const decoder = new TextDecoder();
      ws.onopen = () => ws.send(JSON.stringify({ setup: pass.setup }));
      ws.onmessage = (event) => {
        let msg: ServerMessage & { setupComplete?: object };
        try {
          msg = JSON.parse(typeof event.data === "string" ? event.data : decoder.decode(event.data as ArrayBuffer)) as ServerMessage;
        } catch {
          return;
        }
        if (msg.setupComplete && !ready) {
          ready = true;
          clearTimeout(timer);
          resolve(true);
          return;
        }
        if (l.ws === ws) onMessage(msg);
      };
      ws.onclose = (event) => {
        clearTimeout(timer);
        if (!ready) {
          if (event.reason) console.warn("[voice] Live closed:", event.code, event.reason);
          return resolve(false);
        }
        // the session ran out (they last about 15 minutes) or the line dropped: carry on with a new one
        if (l.ws === ws && l.on) void reconnect();
      };
      l.ws = ws;
    });
  }

  async function reconnect() {
    const l = live.current;
    l.ws = null;
    stopAudio();
    l.waiting = false;
    l.turnDone = true;
    l.muted = true;
    show("starting");
    if (l.on && (await connect())) {
      l.muted = false;
      l.heardAt = performance.now();
      show("listening");
      return;
    }
    if (!l.on) return;
    end();
    setProblem("The voice call dropped. Tap Talk to start again, or type instead.");
  }

  /* Starts voice mode (from a tap, so the browser allows the mic and the speaker). */
  async function start() {
    const l = live.current;
    if (l.on || stateRef.current !== "off") return;
    setProblem(null);
    show("starting");
    // Unlock sound now, inside the tap (Safari only allows it there).
    const ctx = new AudioContext();
    void ctx.resume();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: MIC });
    } catch {
      void ctx.close();
      show("off");
      setProblem("I need your microphone to hear you. Please allow it in your browser, or type instead.");
      return;
    }
    const fallBack = () => {
      l.broken = true;
      l.on = false;
      l.ws = null;
      l.ctx = null;
      l.stream = null;
      show("off");
      failRef.current({ ctx, stream });
    };
    if (l.broken || typeof WebSocket === "undefined" || !ctx.createScriptProcessor) return fallBack();
    l.ctx = ctx;
    l.stream = stream;
    l.on = true;
    l.muted = true;
    if (!(await connect())) {
      if (!l.on) return; // ended while connecting
      return fallBack();
    }
    if (!l.on) return;

    // The mic, in small pieces (about a tenth of a second each), straight to Gemini.
    const node = ctx.createScriptProcessor(4096, 1, 1);
    const hush = ctx.createGain();
    hush.gain.value = 0;
    ctx.createMediaStreamSource(stream).connect(node);
    node.connect(hush).connect(ctx.destination);
    node.onaudioprocess = (event) => {
      if (!l.on) return;
      const input = event.inputBuffer.getChannelData(0);
      let sum = 0;
      for (const x of input) sum += x * x;
      const rms = Math.sqrt(sum / input.length);
      send({ realtimeInput: { audio: { data: micChunk(input, ctx.sampleRate, l.muted), mimeType: `audio/pcm;rate=${IN_RATE}` } } });
      if (l.muted) return;
      setLevel(Math.min(1, rms * 12));
      l.peak = Math.max(l.peak, rms);
      if (performance.now() - l.heardAt > IDLE_MS) {
        // nothing heard for a while: say why, instead of quietly listening on
        setProblem(
          l.peak < SILENT_MIC
            ? "I can't hear anything from your microphone. Check it isn't muted and that the right one is picked in your browser, or type instead."
            : "You sound very quiet. Come a little closer to the mic.",
        );
        l.heardAt = performance.now();
        l.peak = 0;
      }
    };
    l.node = node;
    l.muted = false;
    l.turnDone = true;
    l.heardAt = performance.now();
    show("listening");
  }

  /* Tap while she speaks: stop her and listen. While listening: tell Gemini they've finished. */
  function interrupt() {
    const l = live.current;
    if (!l.on) return;
    const now = stateRef.current;
    if (now === "speaking") {
      stopAudio();
      l.dropping = true;
      l.turnDone = true;
      maybeListen();
    } else if (now === "listening" || now === "hearing") {
      send({ realtimeInput: { audioStreamEnd: true } });
    }
  }

  function end() {
    const l = live.current;
    l.on = false;
    const ws = l.ws;
    l.ws = null;
    ws?.close();
    if (l.unmuteTimer) clearTimeout(l.unmuteTimer);
    l.unmuteTimer = 0;
    if (l.node) l.node.onaudioprocess = null;
    l.node?.disconnect();
    l.node = null;
    stopAudio();
    l.stream?.getTracks().forEach((t) => t.stop());
    l.stream = null;
    void l.ctx?.close();
    l.ctx = null;
    l.waiting = false;
    setLevel(0);
    show("off");
  }

  // Leaving the page ends the call.
  useEffect(() => () => end(), []); // eslint-disable-line react-hooks/exhaustive-deps

  return { state, level, problem, start, interrupt, end, on: state !== "off" };
}
