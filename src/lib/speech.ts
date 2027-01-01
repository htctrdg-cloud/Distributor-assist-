// Multi-path Arabic/English audio playback engine:
// 1) Local /api/tts MP3 stream (when backend server is available)
// 2) Direct HTTPS translate.google.com/translate_tts MP3 (tw-ob -> gtx, works on static hosting with no-referrer)
// 3) Hardened chunked browser speechSynthesis fallback (retained utterance + resume keep-alive + retry per chunk)

export interface SpeechState {
  activeId: string | null;
  status: 'idle' | 'loading' | 'playing';
}

let currentState: SpeechState = { activeId: null, status: 'idle' };
const listeners = new Set<(state: SpeechState) => void>();

let currentAudio: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null; // Prevent GC mid-sentence on Chrome/Safari
let synthKeepAliveTimer: number | null = null;
let chunkWatchdogTimer: number | null = null;
let playbackToken = 0;
let attemptToken = 0;

// Probe once so static hosting (Firebase Hosting rewrite -> index.html) never wastes time failing /api/tts
type ServerTtsStatus = 'unknown' | 'available' | 'unavailable';
let serverTtsStatus: ServerTtsStatus = 'unknown';
let serverProbeStarted = false;

function probeServerTtsOnce() {
  if (serverProbeStarted || typeof window === 'undefined') return;
  serverProbeStarted = true;
  fetch('/api/tts?lang=ar&text=test', {
    method: 'GET',
    cache: 'no-store',
  })
    .then((resp) => {
      const ct = (resp.headers.get('content-type') || '').toLowerCase();
      serverTtsStatus = resp.ok && ct.includes('audio') ? 'available' : 'unavailable';
    })
    .catch(() => {
      serverTtsStatus = 'unavailable';
    });
}

// Preload browser voices early so Android/Samsung Chrome has Arabic voices ready on first tap
let voicesReady = false;
function warmBrowserVoices() {
  if (voicesReady || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  voicesReady = true;
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    });
  } catch {
    // ignore
  }
}

if (typeof window !== 'undefined') {
  probeServerTtsOnce();
  warmBrowserVoices();
}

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

function clearWatchdog() {
  if (chunkWatchdogTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(chunkWatchdogTimer);
    chunkWatchdogTimer = null;
  }
}

function clearSynthKeepAlive() {
  if (synthKeepAliveTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(synthKeepAliveTimer);
    synthKeepAliveTimer = null;
  }
}

function clearAudioHandlers(audio: HTMLAudioElement | null) {
  if (!audio) return;
  audio.onended = null;
  audio.onerror = null;
  audio.onplaying = null;
  audio.onstalled = null;
  audio.onabort = null;
}

export function stopSpeaking() {
  playbackToken += 1;
  attemptToken += 1;
  clearWatchdog();
  clearSynthKeepAlive();
  activeUtterance = null;

  if (currentAudio) {
    try {
      clearAudioHandlers(currentAudio);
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

function stripTashkeel(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, '');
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

function splitSpeechChunks(text: string, maxLen = 100): string[] {
  const clean = cleanTextForSpeech(text);
  if (!clean) return [];

  const chunks: string[] = [];
  let remaining = clean;

  // Higher ceiling so long summaries and translated articles play cleanly to the very end
  while (remaining.length > 0 && chunks.length < 60) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }

    let splitAt = -1;
    const puncts = ['. ', '؟ ', '! ', '؛ ', '، ', ': '];
    for (const p of puncts) {
      const idx = remaining.lastIndexOf(p, maxLen);
      if (idx > splitAt && idx >= 25) {
        splitAt = idx + p.length - 1;
      }
    }
    if (splitAt < 25) {
      splitAt = remaining.lastIndexOf(' ', maxLen);
    }
    if (splitAt < 18) {
      splitAt = maxLen;
    }

    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  return chunks.filter(Boolean);
}

function buildAudioSources(rawChunk: string, lang: 'ar' | 'en'): string[] {
  const spoken = lang === 'ar' ? normalizeArabicPronunciation(rawChunk) : rawChunk;
  const plain = lang === 'ar' ? stripTashkeel(rawChunk) : rawChunk;
  const urls: string[] = [];

  if (serverTtsStatus !== 'unavailable') {
    urls.push(`/api/tts?lang=${lang}&text=${encodeURIComponent(rawChunk)}`);
  }

  urls.push(
    `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encodeURIComponent(spoken)}`
  );

  urls.push(
    `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=gtx&q=${encodeURIComponent(plain)}`
  );

  return urls;
}

// Hardened chunked browser speechSynthesis fallback:
// - Retains activeUtterance at module scope (prevents GC silent cutoff)
// - Runs a gentle resume() keep-alive timer (prevents Chrome 15-second silent pause)
// - Retries plain text without tashkeel and skips a bad chunk instead of aborting the whole reading
function speakChunkWithBrowserSynth(
  id: string,
  chunks: string[],
  startIndex: number,
  token: number,
  dominantLang: 'ar' | 'en',
  onDone: () => void
) {
  if (!isSpeechSynthesisSupported() || token !== playbackToken) {
    if (token === playbackToken) onDone();
    return;
  }

  warmBrowserVoices();
  clearSynthKeepAlive();

  let chunkIdx = startIndex;
  let retriedPlain = false;

  // Chrome/Android keep-alive prevents silent mid-utterance freezing
  synthKeepAliveTimer = window.setInterval(() => {
    if (token !== playbackToken) {
      clearSynthKeepAlive();
      return;
    }
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // ignore
    }
  }, 3000);

  const speakNext = () => {
    clearWatchdog();
    if (token !== playbackToken) {
      clearSynthKeepAlive();
      activeUtterance = null;
      return;
    }
    if (chunkIdx >= chunks.length) {
      clearSynthKeepAlive();
      activeUtterance = null;
      onDone();
      return;
    }

    const myAttempt = ++attemptToken;
    const rawChunk = chunks[chunkIdx];
    const chunkLang = dominantLang === 'ar' ? 'ar' : detectChunkLang(rawChunk);
    const spokenChunk =
      chunkLang === 'ar'
        ? retriedPlain
          ? stripTashkeel(rawChunk)
          : normalizeArabicPronunciation(rawChunk)
        : rawChunk;

    try {
      const utterance = new SpeechSynthesisUtterance(spokenChunk);
      activeUtterance = utterance; // Keep alive from garbage collection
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

      let advanced = false;
      const advance = (skipOnRetry: boolean) => {
        if (advanced || token !== playbackToken || myAttempt !== attemptToken) return;
        advanced = true;
        clearWatchdog();
        activeUtterance = null;

        if (!skipOnRetry && !retriedPlain && chunkLang === 'ar') {
          retriedPlain = true;
          speakNext();
          return;
        }
        retriedPlain = false;
        chunkIdx += 1;
        speakNext();
      };

      utterance.onstart = () => {
        if (token !== playbackToken || myAttempt !== attemptToken) return;
        clearWatchdog();
        notify(id, 'playing');
        // Safety ceiling in case a mobile browser fails to emit onend for a chunk
        chunkWatchdogTimer = window.setTimeout(() => advance(true), 22000);
      };

      utterance.onend = () => advance(true);
      utterance.onerror = () => advance(false);

      // Watchdog if onstart never fires (silent hang)
      chunkWatchdogTimer = window.setTimeout(() => advance(false), 5000);

      notify(id, 'playing');
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch {
      retriedPlain = false;
      chunkIdx += 1;
      speakNext();
    }
  };

  speakNext();
}

// Tiny silent WAV used to unlock HTMLAudioElement synchronously inside the user tap gesture before async translation
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function playTextWithAudioElement(
  id: string,
  text: string,
  token: number,
  audio: HTMLAudioElement
) {
  const chunks = splitSpeechChunks(text, 100);
  if (chunks.length === 0) {
    if (token === playbackToken) {
      currentAudio = null;
      notify(null, 'idle');
    }
    return;
  }

  // Keep a single consistent Arabic voice when the text contains Arabic (prevents mid-stream drop when switching voices on model codes like CFW500 / 50 Hz)
  const dominantLang: 'ar' | 'en' = /[\u0600-\u06FF]/.test(text) ? 'ar' : 'en';

  const finishPlayback = () => {
    if (token !== playbackToken) return;
    clearWatchdog();
    clearSynthKeepAlive();
    activeUtterance = null;
    if (currentAudio) {
      clearAudioHandlers(currentAudio);
      currentAudio = null;
    }
    notify(null, 'idle');
  };

  const playChunk = (chunkIdx: number, sourceIdx: number) => {
    clearWatchdog();
    if (token !== playbackToken) return;
    if (chunkIdx >= chunks.length) {
      finishPlayback();
      return;
    }

    const rawChunk = chunks[chunkIdx];
    const chunkLang = dominantLang === 'ar' ? 'ar' : detectChunkLang(rawChunk);
    const sources = buildAudioSources(rawChunk, chunkLang);

    if (sourceIdx >= sources.length) {
      // All MP3 sources failed for this chunk -> switch smoothly to hardened browser speechSynthesis
      clearAudioHandlers(audio);
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore
      }
      currentAudio = null;
      speakChunkWithBrowserSynth(id, chunks, chunkIdx, token, dominantLang, finishPlayback);
      return;
    }

    const myAttempt = ++attemptToken;
    const srcUrl = sources[sourceIdx];
    const isLocalServerUrl = srcUrl.startsWith('/api/tts');

    let handled = false;
    const tryNextSource = () => {
      if (handled || token !== playbackToken || myAttempt !== attemptToken) return;
      handled = true;
      clearWatchdog();
      if (isLocalServerUrl) {
        serverTtsStatus = 'unavailable';
      }
      window.setTimeout(() => {
        playChunk(chunkIdx, sourceIdx + 1);
      }, 120);
    };

    const advanceToNextChunk = () => {
      if (handled || token !== playbackToken || myAttempt !== attemptToken) return;
      handled = true;
      clearWatchdog();
      playChunk(chunkIdx + 1, 0);
    };

    clearAudioHandlers(audio);

    audio.onplaying = () => {
      if (token !== playbackToken || myAttempt !== attemptToken) return;
      if (isLocalServerUrl) {
        serverTtsStatus = 'available';
      }
      clearWatchdog();
      notify(id, 'playing');
      // Guard against a mobile connection stalling permanently mid-sentence
      chunkWatchdogTimer = window.setTimeout(() => {
        if (token === playbackToken && myAttempt === attemptToken) {
          advanceToNextChunk();
        }
      }, 24000);
    };

    audio.onended = () => {
      advanceToNextChunk();
    };

    audio.onerror = () => {
      tryNextSource();
    };

    audio.onstalled = () => {
      // Give mobile data a few seconds to recover before switching source
      if (token !== playbackToken || myAttempt !== attemptToken) return;
      clearWatchdog();
      chunkWatchdogTimer = window.setTimeout(() => {
        tryNextSource();
      }, 6500);
    };

    try {
      audio.src = srcUrl;
      audio.load();
      // If buffering never starts within 7.5s, switch to fallback path automatically
      chunkWatchdogTimer = window.setTimeout(() => {
        tryNextSource();
      }, 7500);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          const name =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name: string }).name)
              : '';
          // AbortError simply means another chunk/stop superseded this attempt
          if (name === 'AbortError') return;
          tryNextSource();
        });
      }
    } catch {
      tryNextSource();
    }
  };

  playChunk(0, 0);
}

export function toggleSpeakArabic(
  id: string,
  text: string,
  onPrepareText?: () => Promise<string>
) {
  if (currentState.activeId === id) {
    stopSpeaking();
    return;
  }

  stopSpeaking();

  const token = ++playbackToken;

  // Unlock HTMLAudioElement immediately inside the user's tap gesture (essential for iOS Safari & Chrome)
  const audio = new Audio();
  audio.preload = 'auto';
  audio.muted = false;
  audio.volume = 1;
  currentAudio = audio;
  notify(id, 'loading');

  if (onPrepareText) {
    // Prime playback synchronously inside the tap gesture so Chrome/Safari allow MP3 playback after async translation
    try {
      audio.src = SILENT_WAV_DATA_URI;
      const unlockPromise = audio.play();
      if (unlockPromise && typeof unlockPromise.catch === 'function') {
        unlockPromise.catch(() => {
          // ignore silent unlock rejection
        });
      }
    } catch {
      // ignore
    }

    onPrepareText()
      .then((prepared) => {
        if (token !== playbackToken) return;
        const finalText = (prepared || text || '').trim();
        if (!finalText) {
          currentAudio = null;
          notify(null, 'idle');
          return;
        }
        playTextWithAudioElement(id, finalText, token, audio);
      })
      .catch(() => {
        if (token !== playbackToken) return;
        // Fallback to whatever text was already available if translation failed
        const fallbackText = (text || '').trim();
        if (!fallbackText) {
          currentAudio = null;
          notify(null, 'idle');
          return;
        }
        playTextWithAudioElement(id, fallbackText, token, audio);
      });
    return;
  }

  playTextWithAudioElement(id, text, token, audio);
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
