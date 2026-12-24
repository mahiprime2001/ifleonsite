"use client";

import { useEffect, useRef, useState } from "react";
import type { AriaChat } from "./useAriaChat";

/*
 * Voice mode for the /chat page, like a phone call with Aria: she listens, notices when the visitor
 * stops talking, sends the recording (Gemini hears English, Telugu, Hindi or a mix), shows and speaks
 * her reply, then listens again. Tapping while she speaks interrupts her; "End" stops it all.
 *
 * Recordings become 16 kHz mono WAV (small, and every browser can make it) and stop at 20 seconds.
 */

export type VoiceState = "off" | "starting" | "listening" | "hearing" | "sending" | "speaking";

const MAX_MS = 20_000;
/* Silence after speech that ends a turn, and how long to wait for speech before starting over. */
const END_SILENCE_MS = 900;
const IDLE_RESTART_MS = 12_000;
const MIN_SPEECH_MS = 350;
/* A tap while listening sends the recording once it's at least this long, heard or not. */
const MIN_SEND_MS = 800;
/*
 * Speech is "loud" against the room's background noise, which is tracked all the time (down fast,
 * up slowly), so starting to talk straight away or a noisy room can't set the bar too high. The bar
 * stays between these two levels.
 */
const MIN_BAR = 0.008;
/* Loudest moment of a turn below this: the mic gives (almost) nothing, e.g. muted or the wrong input. */
const SILENT_MIC = 0.003;
const MAX_BAR = 0.05;
export const MIC: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

function wavBase64(samples: Float32Array, rate: number): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/* Whatever the browser recorded (webm, mp4…) → 16 kHz mono WAV, as base64. */
async function toWav(blob: Blob): Promise<string> {
  const decoder = new AudioContext();
  try {
    const decoded = await decoder.decodeAudioData(await blob.arrayBuffer());
    const rate = 16_000;
    const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    return wavBase64((await offline.startRendering()).getChannelData(0), rate);
  } finally {
    void decoder.close();
  }
}

export function useAriaVoice(chat: AriaChat) {
  const [state, setState] = useState<VoiceState>("off");
  const [level, setLevel] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const live = useRef({
    on: false,
    stream: null as MediaStream | null,
    ctx: null as AudioContext | null,
    analyser: null as AnalyserNode | null,
    recorder: null as MediaRecorder | null,
    timer: 0 as ReturnType<typeof setInterval> | 0,
    /* Ends the current recording now, keeping it if anything was said. */
    finish: null as (() => void) | null,
    /* Her streamed speech: the pieces queued to play, and the download, so both can be stopped. */
    sources: [] as AudioBufferSourceNode[],
    abort: null as AbortController | null,
    /* The room's background noise level, kept from one turn to the next. */
    floor: 0.006,
  });
  const chatRef = useRef(chat);
  useEffect(() => {
    chatRef.current = chat;
  });

  function clearTimer() {
    const l = live.current;
    if (l.timer) clearInterval(l.timer);
    l.timer = 0;
  }

  function stopAudio() {
    const l = live.current;
    l.abort?.abort();
    l.abort = null;
    for (const source of l.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // never started
      }
    }
    l.sources = [];
  }

  /* One turn: record until the visitor has spoken and gone quiet (or 20 s), then send it. */
  function listen() {
    const l = live.current;
    if (!l.on || !l.stream || !l.analyser) return;
    setState("listening");
    const chunks: Blob[] = [];
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(l.stream);
    } catch {
      setProblem("This browser can't record audio. Please type instead.");
      return end();
    }
    l.recorder = recorder;
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const samples = new Float32Array(l.analyser.fftSize);
    const started = performance.now();
    // the room noise heard in the last turn, if any
    let floor = l.floor;
    let speechAt = 0;
    let speechMs = 0;
    let quietSince = 0;
    let keep = false;
    let peak = 0;

    recorder.onstop = async () => {
      clearTimer();
      setLevel(0);
      if (!l.on) return;
      if (!keep) return listen(); // nothing said: start a fresh recording
      setState("sending");
      let wav: string;
      try {
        wav = await toWav(new Blob(chunks, { type: recorder.mimeType }));
      } catch {
        setProblem("I couldn't read that recording. Please try again.");
        return listen();
      }
      const reply = await chatRef.current.sendVoice(wav);
      if (!l.on) return;
      if (!reply) return listen();
      await say();
    };
    recorder.start(250);
    l.finish = () => {
      // the visitor says they're done: send it, unless it's only a moment long
      keep = speechMs > 0 || performance.now() - started >= MIN_SEND_MS;
      clearTimer();
      if (recorder.state === "recording") recorder.stop();
    };

    l.timer = setInterval(() => {
      l.analyser!.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const x of samples) sum += x * x;
      const rms = Math.sqrt(sum / samples.length);
      peak = Math.max(peak, rms);
      setLevel(Math.min(1, rms * 12));
      const now = performance.now();
      // the first moment sets the room's noise level (capped, in case they start talking at once)
      if (now - started < 300) floor = Math.max(floor, Math.min(rms, MAX_BAR / 2.5));
      const bar = Math.min(MAX_BAR, Math.max(MIN_BAR, floor * 2.5));
      const loud = now - started >= 300 && rms > bar;
      // then follow it: down quickly to quieter moments, up slowly in steady noise (very slowly while talking)
      if (rms < floor) floor = floor * 0.5 + rms * 0.5;
      else floor += (rms - floor) * (loud ? 0.005 : 0.05);
      l.floor = floor;
      if (loud) {
        if (!speechAt) speechAt = now;
        speechMs += 100;
        quietSince = 0;
        if (speechMs >= MIN_SPEECH_MS) {
          setState("hearing");
          setProblem(null);
        }
      } else if (speechAt && !quietSince) quietSince = now;

      const spoke = speechMs >= MIN_SPEECH_MS;
      if ((spoke && quietSince && now - quietSince > END_SILENCE_MS) || now - started > MAX_MS) {
        keep = spoke;
        clearTimer();
        recorder.stop();
      } else if (!spoke && now - started > IDLE_RESTART_MS) {
        // nothing heard for a while: say why, instead of quietly listening on
        setProblem(
          peak < SILENT_MIC
            ? "I can't hear anything from your microphone. Check it isn't muted and that the right one is picked in your browser, or type instead."
            : "You sound very quiet. Come a little closer, or tap me when you've finished speaking.",
        );
        clearTimer();
        recorder.stop();
      }
    }, 100);
  }

  /*
   * Her latest reply, spoken as it streams in: each piece of sound is queued right behind the last,
   * so she starts talking in about 3 seconds. Falls back quietly to text if the voice can't be had.
   */
  async function say() {
    const l = live.current;
    const ctx = l.ctx;
    if (!ctx) return listen();
    stopAudio();
    const abort = new AbortController();
    l.abort = abort;
    const speech = await chatRef.current.streamSpeech(abort.signal);
    if (!l.on || l.abort !== abort) return;
    if (!speech) return listen();
    await ctx.resume().catch(() => {});

    const reader = speech.body.getReader();
    // a little head start so a slow network doesn't make her stutter
    let at = ctx.currentTime + 0.25;
    let carry: Uint8Array | null = null;
    let last: AudioBufferSourceNode | null = null;
    let started = false;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done || l.abort !== abort) break;
        let bytes = value;
        if (carry) {
          const joined = new Uint8Array(carry.length + bytes.length);
          joined.set(carry);
          joined.set(bytes, carry.length);
          bytes = joined;
          carry = null;
        }
        if (bytes.length % 2) {
          carry = bytes.slice(-1);
          bytes = bytes.slice(0, -1);
        }
        if (!bytes.length) continue;
        // copy so the samples start on an even byte, as Int16Array needs
        const pcm = new Int16Array(bytes.slice().buffer);
        const buffer = ctx.createBuffer(1, pcm.length, speech.rate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 0x8000;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        at = Math.max(at, ctx.currentTime + 0.02);
        source.start(at);
        at += buffer.duration;
        l.sources.push(source);
        last = source;
        if (!started) {
          started = true;
          setState("speaking");
        }
      }
    } catch {
      // the stream broke: she stops where she got to
    }
    if (!l.on || l.abort !== abort) return;
    if (!last) return listen();
    last.onended = () => {
      if (l.abort !== abort) return;
      stopAudio();
      if (l.on) listen();
    };
  }

  /*
   * Starts voice mode (from a tap, so the browser allows the mic and the speaker). Live voice that
   * couldn't start hands over the sound and mic it already opened (useVoice.ts).
   */
  async function start(opened?: { ctx: AudioContext; stream: MediaStream }) {
    const l = live.current;
    if (l.on) return;
    setProblem(null);
    setState("starting");
    // Unlock sound now, inside the tap (Safari only allows it there): her streamed voice plays through
    // this AudioContext, which also measures the mic.
    l.ctx = opened?.ctx ?? new AudioContext();
    void l.ctx.resume();
    try {
      l.stream = opened?.stream ?? (await navigator.mediaDevices.getUserMedia({ audio: MIC }));
    } catch {
      void l.ctx.close();
      l.ctx = null;
      setState("off");
      setProblem("I need your microphone to hear you. Please allow it in your browser, or type instead.");
      return;
    }
    l.analyser = l.ctx.createAnalyser();
    l.analyser.fftSize = 1024;
    l.ctx.createMediaStreamSource(l.stream).connect(l.analyser);
    l.on = true;
    listen();
  }

  /* Tap while she speaks: stop her and listen. While listening: send what was said so far. */
  function interrupt() {
    const l = live.current;
    if (!l.on) return;
    if (state === "speaking") {
      stopAudio();
      listen();
    } else if (state === "listening" || state === "hearing") {
      l.finish?.();
    }
  }

  function end() {
    const l = live.current;
    l.on = false;
    clearTimer();
    if (l.recorder?.state === "recording") l.recorder.stop();
    l.recorder = null;
    stopAudio();
    l.stream?.getTracks().forEach((t) => t.stop());
    l.stream = null;
    void l.ctx?.close();
    l.ctx = null;
    l.analyser = null;
    setLevel(0);
    setState("off");
  }

  // Leaving the page ends the call.
  useEffect(() => () => end(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const supported =
    typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined" && typeof AudioContext !== "undefined";

  return { state, level, problem, supported, start, interrupt, end, on: state !== "off" };
}
