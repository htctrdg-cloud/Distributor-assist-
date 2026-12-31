// Client-side fallback used automatically when deployed on static Firebase Hosting (no Node /api/* backend).

function splitChunks(text: string, maxLen = 420): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const parts = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let buf = '';
  for (const part of parts) {
    if (!part) continue;
    if ((buf + ' ' + part).trim().length <= maxLen) {
      buf = (buf + ' ' + part).trim();
    } else {
      if (buf) chunks.push(buf);
      if (part.length <= maxLen) {
        buf = part;
      } else {
        for (let i = 0; i < part.length; i += maxLen) {
          chunks.push(part.slice(i, i + maxLen));
        }
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.slice(0, 6);
}

export function isJsonResponse(resp: Response): boolean {
  return (resp.headers.get('content-type') || '').toLowerCase().includes('application/json');
}

async function clientTranslateGtx(chunk: string): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=${encodeURIComponent(chunk)}`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = (await resp.json()) as unknown[];
    const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[]) : [];
    const joined = segments
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();
    return joined || null;
  } catch {
    return null;
  }
}

async function clientTranslateC5(chunk: string): Promise<string | null> {
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=ar&q=${encodeURIComponent(chunk)}`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = (await resp.json()) as unknown;
    if (Array.isArray(data)) {
      const text = data
        .map((entry) =>
          typeof entry === 'string' ? entry : Array.isArray(entry) ? String(entry[0] || '') : ''
        )
        .join(' ')
        .trim();
      return text || null;
    }
    return typeof data === 'string' && data.trim() ? data.trim() : null;
  } catch {
    return null;
  }
}

async function clientTranslateMyMemory(chunk: string): Promise<string | null> {
  try {
    const subChunks = splitChunks(chunk, 420);
    const out: string[] = [];
    for (const sub of subChunks) {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sub)}&langpair=en|ar`;
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const data = (await resp.json()) as {
        responseData?: { translatedText?: string };
      };
      const translated = (data.responseData?.translatedText || '').trim();
      if (translated) out.push(translated);
    }
    return out.length > 0 ? out.join(' ') : null;
  } catch {
    return null;
  }
}

export async function translateClientFallback(text: string): Promise<string> {
  const chunks = splitChunks(text, 900);
  const out: string[] = [];
  for (const chunk of chunks) {
    const translated =
      (await clientTranslateGtx(chunk)) ||
      (await clientTranslateC5(chunk)) ||
      (await clientTranslateMyMemory(chunk));
    if (translated) out.push(translated);
  }
  if (out.length === 0) throw new Error('تعذر الاتصال بخدمة الترجمة حالياً، حاول مرة أخرى.');
  return out.join(' ');
}

export async function summarizeClientFallback(payload: {
  brand: 'lowara' | 'weg';
  kind: string;
  title: string;
  content: string;
}): Promise<string> {
  const cleanTitle = (payload.title || '').replace(/\s+/g, ' ').trim();
  const cleanContent = (payload.content || '').replace(/\s+/g, ' ').trim();
  const brandLabel = payload.brand === 'lowara' ? 'لوارا (Lowara · Xylem)' : 'ويج (WEG)';
  const kindIntro =
    payload.kind === 'exhibition'
      ? `ملخص مشاركة ${brandLabel} في المعرض`
      : payload.kind === 'case_study'
        ? `ملخص دراسة الحالة والنشرة من ${brandLabel}`
        : payload.kind === 'product'
          ? `ملخص التطبيق للمنتج من ${brandLabel}`
          : `ملخص التحديث الرسمي من ${brandLabel}`;

  const combined = `${cleanTitle} ${cleanContent}`;
  const modelMatches = [
    ...new Set(
      combined.match(
        /\b(CFW\d+[A-Z]?|SSW\d+|W\d{2}(?:\s+Prime)?|W80(?:\s+AXgen)?|W51(?:\s+HD)?|Z\d{1,2}[A-Z]?|ZN\d|ZR\d|L\d{1,2}[WC]|4OS|4GS|e-[A-Z]{2,3}|hydrovar\s*X|Xylect|IE[345]|50\s*Hz|IP\d{2}|VFD)\b/gi
      ) || []
    ),
  ].slice(0, 8);

  const sentences = cleanContent
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
  const snippet = (sentences.slice(0, 3).join(' ') || cleanContent).slice(0, 550);

  let translatedTitle = '';
  if (cleanTitle && !/[\u0600-\u06FF]/.test(cleanTitle)) {
    try {
      translatedTitle = await translateClientFallback(cleanTitle.slice(0, 220));
    } catch {
      translatedTitle = '';
    }
  }

  let translatedCore = '';
  if (snippet) {
    try {
      translatedCore = await translateClientFallback(snippet);
    } catch {
      translatedCore = '';
    }
  }

  const usageHint =
    payload.brand === 'lowara'
      ? payload.kind === 'exhibition'
        ? 'يفيد الموزع في متابعة أحدث حلول الضخ المعروضة وتجهيز العروض الفنية للعملاء.'
        : 'تطبيق عملي: مناسب لمشاريع المياه والآبار العميقة، الرفع في المباني والفنادق، والري الزراعي بكفاءة عالية بنظام 50 هرتز.'
      : payload.kind === 'exhibition'
        ? 'يفيد الموزع في الاطلاع على أحدث أنظمة التشغيل والتحكم التي تعرضها ويج عالمياً.'
        : 'تطبيق عملي: مناسب للمصانع والمقاولات ومضخات المياه والزراعة مع توفير الطاقة وحماية المحركات بنظام 50 هرتز / IEC.';

  const lines: string[] = [
    `${kindIntro}${translatedTitle ? `: ${translatedTitle}` : cleanTitle ? `: ${cleanTitle}` : ''}`,
  ];
  if (translatedCore) lines.push(`الفكرة الأساسية:\n${translatedCore}`);
  else if (snippet) lines.push(`الفكرة الأساسية:\n${snippet}`);
  if (modelMatches.length > 0) lines.push(`أبرز السلاسل والمواصفات: ${modelMatches.join('، ')}`);
  lines.push(usageHint);
  return lines.join('\n\n');
}

export interface FallbackFeedItem {
  id: string;
  brand: 'lowara' | 'weg';
  kind: 'product' | 'exhibition' | 'news' | 'case_study';
  titleEn: string;
  excerptEn: string;
  exhibitionShowcaseEn?: string;
  sourceUrl: string;
  publishedAt: string;
  year: number;
}

function unwrapRedirectUrl(rawUrl: string): string {
  const clean = (rawUrl || '').trim();
  if (!clean) return '';
  try {
    const parsed = new URL(clean);
    if (/bing\.com$/i.test(parsed.hostname) && parsed.pathname.includes('apiclick.aspx')) {
      const target = parsed.searchParams.get('url');
      if (target && /^https?:\/\//i.test(target)) return target;
    }
  } catch {
    // keep rawUrl
  }
  return clean;
}

function stripTagsClient(html: string): string {
  return (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#8217;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyClientKind(title: string, text: string): FallbackFeedItem['kind'] {
  const combined = `${title} ${text}`.toLowerCase();
  if (/\b(case study|case-study|bulletin|whitepaper|application note|retrofits|modernise|cement facility|pipeline)\b/.test(combined)) {
    return 'case_study';
  }
  if (/\b(expo|exhibition|trade show|adipec|wetex|ifat|mce|weftec|hillhead|stand|hall|booth|showcase)\b/.test(combined)) {
    return 'exhibition';
  }
  if (/\b(award|acqui|partner|named|appoint|report|results|sustainability)\b/.test(title.toLowerCase())) {
    return 'news';
  }
  if (/\b(launch|new product|series|motor|pump|drive|inverter|vfd|soft starter|ie5|ie4|w22|w51|w80|cfw|ssw|e-sv|e-nsc|e-hm|hydrovar|submersible|borehole)\b/.test(combined)) {
    return 'product';
  }
  return 'news';
}

function hashFeedId(brand: string, url: string): string {
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < url.length; i += 1) {
    const ch = url.charCodeAt(i);
    h1 = (h1 * 33) ^ ch;
    h2 = (h2 * 33) ^ (ch + i);
  }
  return `${brand}_${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}`;
}

export interface SharedLiveFeedSnapshot {
  updatedAt?: string;
  items: FallbackFeedItem[];
  discoveredCatalogs: Array<{ titleEn: string; url: string; sourcePage: string }>;
}

export async function fetchSharedLiveFeedsSnapshot(
  brandFilter?: 'lowara' | 'weg'
): Promise<SharedLiveFeedSnapshot> {
  try {
    const resp = await fetch(`/live-feeds.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok || !isJsonResponse(resp)) {
      return { items: [], discoveredCatalogs: [] };
    }
    const data = (await resp.json()) as {
      updatedAt?: string;
      items?: FallbackFeedItem[];
      discoveredCatalogs?: Array<{ titleEn: string; url: string; sourcePage: string }>;
    };
    const items = Array.isArray(data.items)
      ? data.items.filter((it) => !brandFilter || it.brand === brandFilter)
      : [];
    const discoveredCatalogs = Array.isArray(data.discoveredCatalogs)
      ? data.discoveredCatalogs
      : [];
    return { updatedAt: data.updatedAt, items, discoveredCatalogs };
  } catch {
    return { items: [], discoveredCatalogs: [] };
  }
}

export async function fetchLatestFeedsClientFallback(
  brandFilter?: 'lowara' | 'weg'
): Promise<FallbackFeedItem[]> {
  const sources: Array<{ brand: 'lowara' | 'weg'; rssUrl: string }> = [];
  if (!brandFilter || brandFilter === 'weg') {
    sources.push(
      { brand: 'weg', rssUrl: 'https://wegpress.net/feed/' },
      { brand: 'weg', rssUrl: 'https://wegpress.net/category/case-studies/feed/' },
      { brand: 'weg', rssUrl: 'https://wegpress.net/category/press-pack/feed/' },
      {
        brand: 'weg',
        rssUrl: 'https://www.bing.com/news/search?q=WEG+motors+OR+CFW500&format=rss&setlang=en',
      },
      {
        brand: 'weg',
        rssUrl:
          'https://www.bing.com/news/search?q=WEG+automation+OR+PLC+OR+contactor+OR+switchgear+OR+breaker&format=rss&setlang=en',
      }
    );
  }
  if (!brandFilter || brandFilter === 'lowara') {
    sources.push({
      brand: 'lowara',
      rssUrl: 'https://www.bing.com/news/search?q=Lowara+OR+Xylem+pumps&format=rss&setlang=en',
    });
  }

  const collected: FallbackFeedItem[] = [];
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();

  await Promise.all(
    sources.map(async (src) => {
      try {
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(src.rssUrl)}`;
        const resp = await fetch(apiUrl, { signal: AbortSignal.timeout(10000) });
        if (!resp.ok) return;
        const data = (await resp.json()) as {
          status?: string;
          items?: Array<{
            title?: string;
            link?: string;
            pubDate?: string;
            description?: string;
            content?: string;
          }>;
        };
        if (data.status !== 'ok' || !Array.isArray(data.items)) return;

        for (const raw of data.items) {
          const titleEn = stripTagsClient(raw.title || '').slice(0, 260);
          const sourceUrl = unwrapRedirectUrl(raw.link || '').slice(0, 500);
          if (!titleEn || !sourceUrl || !/^https?:\/\//i.test(sourceUrl)) continue;
          if (
            /\b(se incorpora|celebra su|se traslada|nuevas oficinas|nueva sede|form 10-k|proxy statement|untitled)\b/i.test(
              titleEn
            )
          ) {
            continue;
          }

          const parsedDate = raw.pubDate ? new Date(raw.pubDate.replace(' ', 'T')) : null;
          const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
          const year = validDate ? validDate.getFullYear() : 2026;
          if (year < 2026) continue;

          const excerptEn = stripTagsClient(raw.content || raw.description || titleEn).slice(0, 2000);
          if (
            src.brand === 'lowara' &&
            !/\b(lowara|xylem|hydrovar|ifat|mce|weftec|evoqua|submersible|borehole|e-sv|e-nsc|e-hm|pump|water)\b/i.test(
              `${titleEn} ${excerptEn}`
            )
          ) {
            continue;
          }
          if (
            src.brand === 'weg' &&
            !/\b(weg|cfw|ssw|w22|w51|w80|motor|drive|inverter|generator|automation)\b/i.test(
              `${titleEn} ${excerptEn}`
            )
          ) {
            continue;
          }

          const normTitle = `${src.brand}:${titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;
          if (seenUrls.has(sourceUrl) || seenTitles.has(normTitle)) continue;
          seenUrls.add(sourceUrl);
          seenTitles.add(normTitle);

          const kind = classifyClientKind(titleEn, excerptEn);
          collected.push({
            id: hashFeedId(src.brand, sourceUrl),
            brand: src.brand,
            kind,
            titleEn,
            excerptEn: excerptEn || titleEn,
            exhibitionShowcaseEn: kind === 'exhibition' ? excerptEn.slice(0, 800) : undefined,
            sourceUrl,
            publishedAt: validDate ? validDate.toISOString() : new Date().toISOString(),
            year,
          });
        }
      } catch {
        // Skip failing backup source silently and continue with others
      }
    })
  );

  return collected.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

