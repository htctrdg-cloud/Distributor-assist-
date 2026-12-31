// Reliable Arabic/English audio playback via /api/tts MP3 stream (works in iframes, iOS Safari & Android Chrome)
// with chunk retry and chunked browser speechSynthesis fallback when offline or on static hosting.

export interface SpeechState {
  activeId: string | null;
  status: 'idle' | 'loading' | 'playing';
}

let currentState: SpeechState = { activeId: null, status: 'idle' };
const listeners = new Set<(state: SpeechState) => void>();

let currentAudio: HTMLAudioElement | null = null;
let playbackToken = 0;

function notify(activeId: string | null, status: SpeechState['status']) {
  currentState = { activeId, status };
  listeners.forEach((cb) => cb(currentState));
}

export function subscribeSpeechState(cb: (state: SpeechState) => void): () => void {
  listeners.add(cb);
  cb(currentState);
  return () => {
    listeners.delete(cb);
  };
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  playbackToken += 1;

  if (currentAudio) {
    try {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.onplaying = null;
      currentAudio.pause();
      currentAudio.removeAttribute('src');
      currentAudio.load();
    } catch {
      // ignore
    }
    currentAudio = null;
  }

  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  notify(null, 'idle');
}

// Apply exact Arabic tashkeel for domain terms so TTS pronounces them accurately without altering displayed text
export function normalizeArabicPronunciation(text: string): string {
  const bStart = '(^|[\\s،.؛:()\\[\\]«»"\'–—/\\-])';
  const bEnd = '(?=$|[\\s،.؛:()\\[\\]«»"\'–—/\\-])';

  return text
    .replace(
      new RegExp(`${bStart}(و|ف)?(ب|ل)?(ال)?تدفق(ها|ه|ات)?${bEnd}`, 'g'),
      (_m, pre, c = '', p = '', al = '', suf = '') => {
        const prefix = al
          ? `${c}${p === 'ب' ? 'بِ' : p === 'ل' ? 'لِ' : p}التَّدَفُّق`
          : `${c}${p === 'ب' ? 'بِ' : p === 'ل' ? 'لِ' : p}تَدَفُّق`;
        return `${pre}${prefix}${suf}`;
      }
    )
    .replace(
      new RegExp(`${bStart}(و|ف)?(ب|ل)?(ال)?رفع${bEnd}`, 'g'),
      (_m, pre, c = '', p = '', al = '') => {
        const prep = p === 'ب' ? 'بِ' : p === 'ل' ? 'لِ' : p;
        return `${pre}${c}${prep}${al ? 'الرَّفْع' : 'رَفْع'}`;
      }
    )
    .replace(
      new RegExp(`${bStart}(و|ف)?(ب|ل)?(ال)?قطر(ها|ه)?${bEnd}`, 'g'),
      (_m, pre, c = '', p = '', al = '', suf = '') => {
        const prep = p === 'ب' ? 'بِ' : p === 'ل' ? 'لِ' : p;
        return `${pre}${c}${prep}${al ? 'القُطْر' : 'قُطْر'}${suf}`;
      }
    );
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[*#_`~|•·]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectChunkLang(chunk: string): 'ar' | 'en' {
  return /[\u0600-\u06FF]/.test(chunk) ? 'ar' : 'en';
}

function splitSpeechChunks(text: string, maxLen = 115): string[] {
  const clean = cleanTextForSpeech(text);
  if (!clean) return [];

  const chunks: string[] = [];
  let remaining = clean;

  while (remaining.length > 0 && chunks.length < 24) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }

    let splitAt = -1;
    const puncts = ['. ', '؟ ', '! ', '؛ ', '، ', ': '];
    for (const p of puncts) {
      const idx = remaining.lastIndexOf(p, maxLen);
      if (idx > splitAt && idx >= 30) {
        splitAt = idx + p.length - 1;
      }
    }
    if (splitAt < 30) {
      splitAt = remaining.lastIndexOf(' ', maxLen);
    }
    if (splitAt < 20) {
      splitAt = maxLen;
    }

    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  return chunks.filter(Boolean);
}

// Chunked browser speechSynthesis fallback (avoids Chrome Android silent cutoff on utterances > ~15s)
function fallbackBrowserSpeech(id: string, chunks: string[], startIndex: number, token: number) {
  if (!isSpeechSynthesisSupported() || token !== playbackToken) {
    if (token === playbackToken) notify(null, 'idle');
    return;
  }

  const remaining = chunks.slice(startIndex).filter(Boolean);
  if (remaining.length === 0) {
    notify(null, 'idle');
    return;
  }

  let idx = 0;

  const speakNext = () => {
    if (token !== playbackToken) return;
    if (idx >= remaining.length) {
      notify(null, 'idle');
      return;
    }

    const rawChunk = remaining[idx];
    idx += 1;
    const chunkLang = detectChunkLang(rawChunk);
    const spokenChunk = chunkLang === 'ar' ? normalizeArabicPronunciation(rawChunk) : rawChunk;

    try {
      const utterance = new SpeechSynthesisUtterance(spokenChunk);
      utterance.lang = chunkLang === 'ar' ? 'ar-SA' : 'en-US';
      utterance.rate = chunkLang === 'ar' ? 0.96 : 0.98;
      utterance.volume = 1;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        chunkLang === 'ar'
          ? voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('ar-')) ||
            voices.find((v) => v.lang.toLowerCase() === 'ar')
          : voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('en-'));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
      }

      utterance.onstart = () => {
        if (token === playbackToken) notify(id, 'playing');
      };
      utterance.onend = () => {
        speakNext();
      };
      utterance.onerror = () => {
        if (token === playbackToken) notify(null, 'idle');
      };

      notify(id, 'playing');
      window.speechSynthesis.speak(utterance);
    } catch {
      if (token === playbackToken) notify(null, 'idle');
    }
  };

  speakNext();
}

export function toggleSpeakArabic(id: string, text: string) {
  if (currentState.activeId === id) {
    stopSpeaking();
    return;
  }

  stopSpeaking();

  const chunks = splitSpeechChunks(text, 115);
  if (chunks.length === 0) return;

  const token = ++playbackToken;

  // Create and kick off Audio immediately inside user click gesture (critical for iOS Safari & Chrome)
  const audio = new Audio();
  audio.preload = 'auto';
  audio.muted = false;
  audio.volume = 1;
  currentAudio = audio;
  notify(id, 'loading');

  let index = 0;
  let retriedCurrent = false;

  const playChunk = (chunkIdx: number, isRetry: boolean) => {
    if (token !== playbackToken) return;
    if (chunkIdx >= chunks.length) {
      currentAudio = null;
      notify(null, 'idle');
      return;
    }

    const rawChunk = chunks[chunkIdx];
    const chunkLang = detectChunkLang(rawChunk);
    const cacheBust = isRetry ? '&retry=1' : '';

    audio.src = `/api/tts?lang=${chunkLang}&text=${encodeURIComponent(rawChunk)}${cacheBust}`;

    audio.onplaying = () => {
      retriedCurrent = false;
      if (token === playbackToken) notify(id, 'playing');
    };

    audio.onended = () => {
      retriedCurrent = false;
      index = chunkIdx + 1;
      playChunk(index, false);
    };

    audio.onerror = () => {
      if (token !== playbackToken) return;
      if (!isRetry && !retriedCurrent) {
        retriedCurrent = true;
        window.setTimeout(() => playChunk(chunkIdx, true), 250);
        return;
      }
      currentAudio = null;
      fallbackBrowserSpeech(id, chunks, chunkIdx, token);
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (token !== playbackToken) return;
        if (!isRetry && !retriedCurrent) {
          retriedCurrent = true;
          window.setTimeout(() => playChunk(chunkIdx, true), 250);
          return;
        }
        currentAudio = null;
        fallbackBrowserSpeech(id, chunks, chunkIdx, token);
      });
    }
  };

  playChunk(0, false);
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function startVoiceDictation(options: {
  lang?: string;
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  onEnd?: () => void;
}): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onError?.('الإملاء الصوتي غير متاح في هذا المتصفح، يمكنك الكتابة مباشرة.');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = options.lang || 'ar-SA';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    let combined = '';
    for (let i = 0; i < event.results.length; i++) {
      combined += (event.results[i]?.[0]?.transcript || '') + ' ';
    }
    const trimmed = combined.trim();
    if (trimmed) {
      options.onTranscript(trimmed);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') {
      options.onError?.('يرجى السماح بصلاحية الميكروفون من إعدادات المتصفح.');
    } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
      options.onError?.('تعذر التقاط الصوت بوضوح، حاول مرة أخرى.');
    }
  };

  recognition.onend = () => {
    options.onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    options.onError?.('تعذر تشغيل الميكروفون الآن.');
    return null;
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
