import { SLOW_SPEECH_RATE } from './types';

export const NORMAL_RATE = 1;
export const SLOW_RATE = SLOW_SPEECH_RATE;

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeSpeechId = 0;
let soundEffectsEnabled = true;
let audioContext: AudioContext | null = null;

type SpeechListener = () => void;
const voiceListeners = new Set<SpeechListener>();
let voiceProbeStarted = false;

function speechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function isMandarinVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = voice.lang.toLowerCase().replace('_', '-');
  return lang === 'zh-cn' || lang === 'zh-hans-cn' || lang === 'cmn-cn' || lang === 'cmn-hans-cn';
}

function isChineseVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = voice.lang.toLowerCase();
  return lang.startsWith('zh') || lang.startsWith('cmn') || /chinese|mandarin|普通话|中文/i.test(voice.name);
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!speechAvailable()) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) cachedVoices = voices;
  return cachedVoices;
}

function startVoiceProbe(): void {
  if (voiceProbeStarted || !speechAvailable()) return;
  voiceProbeStarted = true;
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    refreshVoices();
    voiceListeners.forEach((listener) => listener());
  });
}

/**
 * Picks the best Mandarin voice the device offers:
 * 1. A zh-CN Mandarin voice, 2. another Chinese voice, 3. null (browser default with lang="zh-CN").
 */
export function pickMandarinVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;
  const preferredNames = [
    'Ting-Ting',
    'Tingting',
    'Xiaoxiao',
    'Xiaoyi',
    'Yunxi',
    'Lili',
    'Google 普通话',
    'Microsoft Xiaoxiao',
  ];
  const mandarin = voices.filter(isMandarinVoice);
  for (const name of preferredNames) {
    const match = mandarin.find((voice) => voice.name.toLowerCase().includes(name.toLowerCase()));
    if (match) return match;
  }
  if (mandarin.length > 0) return mandarin[0];
  const chinese = voices.filter(isChineseVoice);
  if (chinese.length > 0) return chinese.find((voice) => voice.default) ?? chinese[0];
  return null;
}

export interface VoiceStatus {
  supported: boolean;
  voicesLoaded: boolean;
  hasMandarinVoice: boolean;
  voiceName: string | null;
  usingFallback: boolean;
}

/** Describes what the current device can do for Mandarin speech. */
export function getVoiceStatus(): VoiceStatus {
  if (!speechAvailable()) {
    return { supported: false, voicesLoaded: false, hasMandarinVoice: false, voiceName: null, usingFallback: true };
  }
  startVoiceProbe();
  const voices = refreshVoices();
  const chosen = pickMandarinVoice();
  return {
    supported: true,
    voicesLoaded: voices.length > 0,
    hasMandarinVoice: chosen !== null,
    voiceName: chosen?.name ?? null,
    usingFallback: chosen === null,
  };
}

/** Subscribe to voice-list changes (voices load asynchronously on iOS Safari). */
export function onVoicesChanged(listener: SpeechListener): () => void {
  startVoiceProbe();
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

/** Stops any current speech and invalidates its callbacks. */
export function stopSpeaking(): void {
  if (!speechAvailable()) return;
  activeSpeechId += 1;
  activeUtterance = null;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Some browsers throw when the speech engine is not ready yet.
  }
}

export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/**
 * Speaks Mandarin text with the best available zh-CN voice.
 * Falls back to the browser voice for lang="zh-CN" if no Mandarin voice is installed.
 * Returns true when the browser speech engine accepted the utterance.
 */
export function speak(text: string, options: SpeakOptions = {}): boolean {
  const cleanText = text.trim();
  if (!cleanText) return false;

  if (!speechAvailable()) {
    options.onStart?.();
    const timer = setTimeout(() => options.onEnd?.(), 650);
    // Keep the callback meaningful in non-speech environments without leaking work.
    void timer;
    return false;
  }

  startVoiceProbe();
  const id = ++activeSpeechId;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors and try to speak anyway.
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  activeUtterance = utterance;
  utterance.lang = 'zh-CN';
  utterance.rate = Math.min(2, Math.max(0.5, options.rate ?? NORMAL_RATE));
  utterance.pitch = 1;
  utterance.volume = 1;

  const voice = pickMandarinVoice();
  if (voice) utterance.voice = voice;

  const isCurrent = () => id === activeSpeechId;
  utterance.onstart = () => {
    if (isCurrent()) options.onStart?.();
  };
  utterance.onend = () => {
    if (isCurrent()) {
      activeUtterance = null;
      options.onEnd?.();
    }
  };
  utterance.onerror = () => {
    if (isCurrent()) {
      activeUtterance = null;
      options.onError?.();
      options.onEnd?.();
    }
  };

  // Safari on iPad can drop an utterance if speak() is called in the same tick as cancel().
  window.setTimeout(() => {
    if (!isCurrent() || !speechAvailable()) return;
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      activeUtterance = null;
      options.onError?.();
      options.onEnd?.();
    }
  }, 24);

  return true;
}

export function setSoundEffectsEnabled(enabled: boolean): void {
  soundEffectsEnabled = enabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioContext) return audioContext;
  const AudioCtor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    audioContext = new AudioCtor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

function tone(
  context: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  gainValue: number,
  type: OscillatorType = 'sine',
): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

export type SfxName = 'correct' | 'error' | 'complete' | 'flip' | 'click' | 'unlock';

/** Subtle Web Audio UI sounds. No audio files are downloaded. */
export function playSfx(name: SfxName): void {
  if (!soundEffectsEnabled) return;
  const context = getAudioContext();
  if (!context) return;
  if (context.state === 'suspended') {
    void context.resume().catch(() => undefined);
  }

  switch (name) {
    case 'correct':
      tone(context, 659.25, 0, 0.16, 0.055);
      tone(context, 880, 0.08, 0.22, 0.05);
      break;
    case 'error':
      tone(context, 174.61, 0, 0.2, 0.06, 'triangle');
      tone(context, 146.83, 0.07, 0.22, 0.045, 'sine');
      break;
    case 'complete':
      tone(context, 523.25, 0, 0.34, 0.05);
      tone(context, 659.25, 0.09, 0.34, 0.05);
      tone(context, 783.99, 0.18, 0.36, 0.05);
      tone(context, 1046.5, 0.28, 0.55, 0.045);
      break;
    case 'flip':
      tone(context, 440, 0, 0.07, 0.025, 'triangle');
      break;
    case 'click':
      tone(context, 880, 0, 0.04, 0.018);
      break;
    case 'unlock':
      tone(context, 587.33, 0, 0.14, 0.045);
      tone(context, 783.99, 0.09, 0.24, 0.045);
      break;
    default:
      break;
  }
}

// Keeps a reference alive for Safari, which can garbage-collect utterances mid-speech.
export function getActiveUtterance(): SpeechSynthesisUtterance | null {
  return activeUtterance;
}
