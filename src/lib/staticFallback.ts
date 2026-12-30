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

export async function translateClientFallback(text: string): Promise<string> {
  const chunks = splitChunks(text, 420);
  const out: string[] = [];
  for (const chunk of chunks) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=en|ar`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('تعذرت الترجمة حالياً، حاول مرة أخرى.');
    const data = (await resp.json()) as {
      responseData?: { translatedText?: string };
    };
    const translated = (data.responseData?.translatedText || '').trim();
    if (translated) out.push(translated);
  }
  if (out.length === 0) throw new Error('لم يصل نص مترجم.');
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
