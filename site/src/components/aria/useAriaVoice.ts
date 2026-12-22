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
const END_SILENCE_MS = 1300;
const IDLE_RESTART_MS = 12_000;
const MIN_SPEECH_MS = 350;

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

const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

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
    audio: null as HTMLAudioElement | null,
    url: "",
    /* Ends the current recording now, keeping it if anything was said. */
    finish: null as (() => void) | null,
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
    if (l.audio) {
      l.audio.onended = null;
      l.audio.pause();
    }
    if (l.url) URL.revokeObjectURL(l.url);
    l.url = "";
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
    let floor = 0.01;
    let speechAt = 0;
    let speechMs = 0;
    let quietSince = 0;
    let keep = false;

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
      keep = speechMs > 0;
      clearTimer();
      if (recorder.state === "recording") recorder.stop();
    };

    l.timer = setInterval(() => {
      l.analyser!.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const x of samples) sum += x * x;
      const rms = Math.sqrt(sum / samples.length);
      setLevel(Math.min(1, rms * 12));
      const now = performance.now();
      // the first moment sets the room's noise level; speech is clearly louder than it
      if (now - started < 300) floor = Math.max(floor, rms);
      const loud = rms > Math.max(0.02, floor * 2.5);
      if (loud) {
        if (!speechAt) speechAt = now;
        speechMs += 100;
        quietSince = 0;
        if (speechMs >= MIN_SPEECH_MS) setState("hearing");
      } else if (speechAt && !quietSince) quietSince = now;

      const spoke = speechMs >= MIN_SPEECH_MS;
      if ((spoke && quietSince && now - quietSince > END_SILENCE_MS) || now - started > MAX_MS) {
        keep = spoke;
        clearTimer();
        recorder.stop();
      } else if (!spoke && now - started > IDLE_RESTART_MS) {
        clearTimer();
        recorder.stop();
      }
    }, 100);
  }

  /* Her latest reply, spoken. Falls back quietly to text if the voice can't be had. */
  async function say() {
    const l = live.current;
    const audio = await chatRef.current.fetchSpeech();
    if (!l.on) return;
    if (!audio || !l.audio) return listen();
    stopAudio();
    const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
    l.url = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
    l.audio.src = l.url;
    l.audio.onended = () => {
      stopAudio();
      if (l.on) listen();
    };
    setState("speaking");
    try {
      await l.audio.play();
    } catch {
      stopAudio();
      listen();
    }
  }

  /* Starts voice mode (from a tap, so the browser allows the mic and the speaker). */
  async function start() {
    const l = live.current;
    if (l.on) return;
    setProblem(null);
    setState("starting");
    // Unlock audio playback now, inside the tap; later replies reuse this element.
    l.audio ??= new Audio();
    l.audio.src = SILENT_WAV;
    l.audio.play().catch(() => {});
    try {
      l.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch {
      setState("off");
      setProblem("I need your microphone to hear you. Please allow it in your browser, or type instead.");
      return;
    }
    l.ctx = new AudioContext();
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
