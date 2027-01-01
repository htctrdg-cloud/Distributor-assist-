import dotenv from 'dotenv';
dotenv.config();

import express, { type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function isAllowedManufacturerHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === 'xylem.com' ||
    host.endsWith('.xylem.com') ||
    host === 'xylect.com' ||
    host.endsWith('.xylect.com') ||
    host === 'weg.net' ||
    host.endsWith('.weg.net')
  );
}

function isAllowedArticleHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  const allowedDomains = [
    'xylem.com',
    'xylect.com',
    'weg.net',
    'wegpress.net',
    'news.google.com',
    'wateronline.com',
    'waterworld.com',
    'worldpumps.com',
    'impeller.net',
    'empoweringpumps.com',
    'businesswire.com',
    'prnewswire.com',
    'globenewswire.com',
  ];
  return allowedDomains.some((d) => host === d || host.endsWith(`.${d}`));
}

async function tryResolveGoogleNewsUrl(rawUrl: string): Promise<string | null> {
  try {
    const pageResp = await fetch(rawUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(7000),
    });
    if (pageResp.url && !/news\.google\.com/i.test(pageResp.url)) {
      return pageResp.url;
    }
    const html = await pageResp.text();
    const id = html.match(/data-n-a-id="([^"]+)"/)?.[1];
    const ts = html.match(/data-n-a-ts="([^"]+)"/)?.[1];
    const sg = html.match(/data-n-a-sg="([^"]+)"/)?.[1];
    if (!id || !ts || !sg) return null;

    const inner = JSON.stringify([
      'garturlreq',
      [
        ['X', 'X', ['X', 'X'], null, null, 1, 1, 'US:en', null, 1, null, null, null, null, null, 0, 1],
        'X',
        'X',
        1,
        [1, 1, 1],
        1,
        1,
        null,
        0,
        0,
        null,
        0,
      ],
      id,
      Number(ts),
      sg,
    ]);
    const body = `f.req=${encodeURIComponent(JSON.stringify([[['Fbv4je', inner, null, 'generic']]]))}`;
    const batchResp = await fetch('https://news.google.com/_/DotsSplashUi/data/batchexecute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      },
      body,
      signal: AbortSignal.timeout(6000),
    });
    if (!batchResp.ok) return null;
    const text = await batchResp.text();
    const match = text.match(/garturlres\\",\\"([^\\"]+)/);
    return match?.[1] ? match[1].replace(/\\u003d/g, '=').replace(/\\u0026/g, '&') : null;
  } catch {
    return null;
  }
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&nbsp;/g, ' ');
}

function stripHtml(html: string): string {
  return decodeXmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractArticleParagraphs(html: string): string[] {
  // Narrow to <article> or <main> if present to skip header/footer/menus
  const articleMatch = html.match(/<article[\s>][\s\S]*?<\/article>/i);
  const mainMatch = html.match(/<main[\s>][\s\S]*?<\/main>/i);
  const scoped = (articleMatch?.[0] || mainMatch?.[0] || html)
    .replace(/<(script|style|nav|footer|header|aside|form|noscript|svg)[\s>][\s\S]*?<\/\1>/gi, ' ');

  const pMatches = [...scoped.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
  const paragraphs: string[] = [];
  const seen = new Set<string>();

  for (const m of pMatches) {
    const clean = stripHtml(m[1]);
    if (clean.length < 45) continue;
    if (/cookie|privacy policy|all rights reserved|subscribe|sign up|accept all|javascript/i.test(clean)) {
      continue;
    }
    if (seen.has(clean)) continue;
    seen.add(clean);
    paragraphs.push(clean);
    if (paragraphs.length >= 14) break;
  }

  return paragraphs;
}

type ItemKind = 'product' | 'exhibition' | 'news' | 'case_study';

function classifyItemKind(title: string, text: string, categories: string[]): ItemKind {
  const combined = `${title} ${text} ${categories.join(' ')}`.toLowerCase();
  if (
    /\b(case study|case-study|bulletin|whitepaper|application note|retrofits|modernise|modernisation|cement facility|pipeline management|supporting feed mills|tallest building|tallest residential tower|molino stucky)\b/.test(
      combined
    )
  ) {
    return 'case_study';
  }
  if (
    /\b(expo|exhibition|trade show|adipec|wetex|ifat|mce|mostra convegno|hillhead|press pack|energia|stand|hall|booth|showcase|unveil at)\b/.test(
      combined
    )
  ) {
    return 'exhibition';
  }
  if (
    /\b(award|supplier of the year|acqui|partner|named|appoint|report|results|sustainability)\b/.test(
      title.toLowerCase()
    )
  ) {
    return 'news';
  }
  if (
    /\b(launch|new product|series|motor|pump|drive|inverter|vfd|soft starter|ie5|ie4|w22|w23|w51|w80|cfw|ssw|adl500|e-sv|e-nsc|e-hm|hydrovar|ecocirc|submersible|borehole|bess|duracoil|coating|gear|digital tool)\b/.test(
      combined
    )
  ) {
    return 'product';
  }
  return 'news';
}

interface FeedOutputItem {
  id: string;
  brand: 'lowara' | 'weg';
  kind: ItemKind;
  titleEn: string;
  titleAr?: string;
  excerptEn: string;
  exhibitionLocation?: string;
  exhibitionShowcaseEn?: string;
  sourceUrl: string;
  publishedAt: string;
  year: number;
}

function unwrapBingRedirect(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (/bing\.com$/i.test(parsed.hostname) && parsed.pathname.includes('apiclick.aspx')) {
      const target = parsed.searchParams.get('url');
      if (target && /^https?:\/\//i.test(target)) return target;
    }
  } catch {
    // keep rawUrl
  }
  return rawUrl;
}

function parseRssXml(xml: string, brand: 'lowara' | 'weg'): FeedOutputItem[] {
  const items: FeedOutputItem[] = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];

  for (const block of blocks) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const pubDateMatch = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);
    const contentMatch = block.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/i);
    const descMatch = block.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const catMatches = [...block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)].map((m) =>
      stripHtml(m[1])
    );

    const titleEn = titleMatch ? stripHtml(titleMatch[1]).slice(0, 260) : '';
    const rawLink = linkMatch ? decodeXmlEntities(linkMatch[1]).trim() : '';
    const sourceUrl = unwrapBingRedirect(rawLink).slice(0, 500);
    const pubRaw = pubDateMatch ? decodeXmlEntities(pubDateMatch[1]).trim() : '';
    const parsedDate = pubRaw ? new Date(pubRaw) : null;
    const isValidDate = parsedDate && !Number.isNaN(parsedDate.getTime());
    const year = isValidDate ? parsedDate.getFullYear() : 2026;
    if (year < 2026 || !titleEn || !sourceUrl) continue;

    // Skip non-English duplicate regional posts (e.g. Spanish WEG Iberia) and financial filings / unrelated noise
    if (
      /\b(se incorpora|celebra su|se traslada|nuevas oficinas|nueva sede|form 10-k|proxy statement|toposa|turkana|cross-border raids|eye radio|untitled)\b/i.test(
        titleEn
      )
    ) {
      continue;
    }

    const fullContent = contentMatch ? stripHtml(contentMatch[1]) : '';
    const descContent = descMatch ? stripHtml(descMatch[1]) : '';
    const bestText = (fullContent.length > descContent.length ? fullContent : descContent).slice(
      0,
      2400
    );

    // Extra relevance filter for Lowara/Xylem search feeds
    if (
      brand === 'lowara' &&
      !/\b(lowara|xylem|hydrovar|ifat|mce|weftec|cornell|roper|evoqua|submersible|borehole|e-sv|e-nsc|e-hm|pump|water|spare parts)\b/i.test(
        `${titleEn} ${bestText}`
      )
    ) {
      continue;
    }

    const kind = classifyItemKind(titleEn, bestText, catMatches);

    const hash = crypto.createHash('sha256').update(sourceUrl).digest('hex').slice(0, 16);
    const safeId = `${brand}_${hash}`;

    items.push({
      id: safeId,
      brand,
      kind,
      titleEn,
      excerptEn: bestText || titleEn,
      exhibitionShowcaseEn: kind === 'exhibition' ? bestText.slice(0, 800) : undefined,
      sourceUrl,
      publishedAt: isValidDate ? parsedDate.toISOString() : new Date().toISOString(),
      year,
    });
  }

  return items;
}

// Independent HTML backup scraper for Xylem UK Newsroom when RSS aggregators throttle or fail
async function scrapeXylemNewsroom(): Promise<FeedOutputItem[]> {
  const items: FeedOutputItem[] = [];
  try {
    const resp = await fetch('https://www.xylem.com/en-uk/about-xylem/newsroom/', {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!resp.ok) return items;
    const html = await resp.text();
    const seen = new Set<string>();
    const linkMatches = html.matchAll(/<a[^>]+href="([^"]*\/about-xylem\/newsroom\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
    for (const m of linkMatches) {
      const rawHref = m[1];
      const titleEn = stripHtml(m[2]).slice(0, 240);
      if (titleEn.length < 22 || titleEn.length > 220) continue;
      if (/read more|view all|press kit|media contact|newsroom home/i.test(titleEn)) continue;
      const sourceUrl = rawHref.startsWith('http') ? rawHref : `https://www.xylem.com${rawHref}`;
      if (seen.has(sourceUrl) || /\/newsroom\/?$/i.test(sourceUrl)) continue;
      seen.add(sourceUrl);
      if (!/\b(xylem|lowara|water|pump|treatment|hydrovar|weftec|ifat|mce|sustain|digital|utility)\b/i.test(titleEn)) {
        continue;
      }
      const yearMatch = sourceUrl.match(/\b(202[6-9])\b/) || titleEn.match(/\b(202[6-9])\b/);
      const year = yearMatch ? Number(yearMatch[1]) : new Date().getFullYear();
      if (year < 2026) continue;
      const hash = crypto.createHash('sha256').update(sourceUrl).digest('hex').slice(0, 16);
      items.push({
        id: `lowara_${hash}`,
        brand: 'lowara',
        kind: classifyItemKind(titleEn, titleEn, []),
        titleEn,
        excerptEn: titleEn,
        sourceUrl,
        publishedAt: new Date().toISOString(),
        year,
      });
      if (items.length >= 10) break;
    }
  } catch {
    // Graceful fallback if Xylem newsroom is temporarily unreachable
  }
  return items;
}

function splitTranslationChunks(text: string, maxLen: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const chunks: string[] = [];
  let remaining = clean;
  while (remaining.length > 0 && chunks.length < 10) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    let splitAt = remaining.lastIndexOf('. ', maxLen);
    if (splitAt < Math.floor(maxLen * 0.35)) splitAt = remaining.lastIndexOf(' ', maxLen);
    if (splitAt < 50) splitAt = maxLen;
    chunks.push(remaining.slice(0, splitAt + 1).trim());
    remaining = remaining.slice(splitAt + 1).trim();
  }
  return chunks.filter(Boolean);
}

async function translateChunkGoogleGtx(chunk: string): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=${encodeURIComponent(chunk)}`;
    const resp = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(10000),
    });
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

async function translateChunkGoogleC5(chunk: string): Promise<string | null> {
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=ar&q=${encodeURIComponent(chunk)}`;
    const resp = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as unknown;
    if (Array.isArray(data)) {
      const text = data
        .map((entry) => (typeof entry === 'string' ? entry : Array.isArray(entry) ? String(entry[0] || '') : ''))
        .join(' ')
        .trim();
      return text || null;
    }
    return typeof data === 'string' && data.trim() ? data.trim() : null;
  } catch {
    return null;
  }
}

async function translateChunkMyMemory(chunk: string): Promise<string | null> {
  try {
    const subChunks = splitTranslationChunks(chunk, 420);
    const out: string[] = [];
    for (const sub of subChunks) {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sub)}&langpair=en|ar`;
      const resp = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!resp.ok) return null;
      const data = (await resp.json()) as {
        responseData?: { translatedText?: string };
      };
      const part = data.responseData?.translatedText?.trim();
      if (part) out.push(part);
    }
    return out.length > 0 ? out.join(' ') : null;
  } catch {
    return null;
  }
}

// Fast, accurate English -> Arabic translation with automatic triple-provider fallback
async function translateTextFree(text: string): Promise<string> {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, 4200);
  if (!clean) return '';

  const chunks = splitTranslationChunks(clean, 1100);
  const translatedParts: string[] = [];

  for (const chunk of chunks) {
    const part =
      (await translateChunkGoogleGtx(chunk)) ||
      (await translateChunkGoogleC5(chunk)) ||
      (await translateChunkMyMemory(chunk));
    if (!part) {
      throw new Error('تعذر الاتصال بخدمة الترجمة حالياً.');
    }
    translatedParts.push(part);
  }

  return translatedParts.join(' ');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Live updates fetcher — fetches real 2026+ RSS feeds with full article content where provided
  app.post('/api/feed/latest', async (req: Request, res: Response) => {
    try {
      const brandFilter = req.body?.brand as 'lowara' | 'weg' | undefined;
      const existingUrls = new Set<string>(
        Array.isArray(req.body?.existingUrls)
          ? req.body.existingUrls.map((u: unknown) => String(u).trim())
          : []
      );

      const currentYear = Math.max(2027, new Date().getFullYear());
      const sources: Array<{ brand: 'lowara' | 'weg'; url: string }> = [];
      if (!brandFilter || brandFilter === 'weg') {
        for (let p = 1; p <= 5; p += 1) {
          sources.push({
            brand: 'weg',
            url: p === 1 ? 'https://wegpress.net/feed/' : `https://wegpress.net/feed/?paged=${p}`,
          });
        }
        sources.push(
          {
            brand: 'weg',
            url: 'https://wegpress.net/feed/?s=case+study',
          },
          {
            brand: 'weg',
            url: 'https://wegpress.net/category/case-studies/feed/',
          },
          {
            brand: 'weg',
            url: 'https://wegpress.net/category/press-pack/feed/',
          },
          {
            brand: 'weg',
            url: 'https://wegpress.net/category/opinion-piece/feed/',
          },
          {
            brand: 'weg',
            url: `https://www.bing.com/news/search?q=WEG+motors+OR+CFW500+OR+W22&format=rss&setlang=en`,
          },
          {
            brand: 'weg',
            url: `https://www.bing.com/news/search?q=WEG+automation+OR+PLC+OR+contactor+OR+switchgear+OR+breaker&format=rss&setlang=en`,
          },
          {
            brand: 'weg',
            url: `https://news.google.com/rss/search?q=%22WEG%22+(CFW500+OR+W22+OR+SSW900+OR+PLC+OR+contactor+OR+switchgear)+(2026+OR+${currentYear})&hl=en-US&gl=US&ceid=US:en`,
          }
        );
      }
      if (!brandFilter || brandFilter === 'lowara') {
        sources.push(
          {
            brand: 'lowara',
            url: `https://www.bing.com/news/search?q=Lowara+OR+Xylem+pumps&format=rss&setlang=en`,
          },
          {
            brand: 'lowara',
            url: `https://news.google.com/rss/search?q=site:xylem.com+(lowara+OR+IFAT+OR+MCE+OR+WEFTEC+OR+hydrovar+OR+submersible+OR+acquisition+OR+multipack)+(2026+OR+${currentYear})&hl=en-US&gl=US&ceid=US:en`,
          },
          {
            brand: 'lowara',
            url: `https://news.google.com/rss/search?q=site:xylem.com/en-uk/resources/case-studies/+lowara&hl=en-US&gl=US&ceid=US:en`,
          },
          {
            brand: 'lowara',
            url: `https://news.google.com/rss/search?q=%22Lowara%22+(2026+OR+${currentYear})&hl=en-US&gl=US&ceid=US:en`,
          }
        );
      }

      const collected: FeedOutputItem[] = [];
      const seenUrls = new Set<string>();
      const seenTitles = new Set<string>();
      let sourcesChecked = 0;

      const pushUniqueItems = (parsed: FeedOutputItem[]) => {
        for (const item of parsed) {
          const normTitle = item.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          if (
            seenUrls.has(item.sourceUrl) ||
            existingUrls.has(item.sourceUrl) ||
            seenTitles.has(`${item.brand}:${normTitle}`)
          ) {
            continue;
          }
          seenUrls.add(item.sourceUrl);
          seenTitles.add(`${item.brand}:${normTitle}`);
          collected.push(item);
        }
      };

      for (const src of sources) {
        try {
          const resp = await fetch(src.url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; MosaedDistributor/4.0)',
              Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
            },
            signal: AbortSignal.timeout(10000),
          });
          if (!resp.ok) continue;
          const xml = await resp.text();
          if (!xml.includes('<item')) continue;
          sourcesChecked += 1;
          pushUniqueItems(parseRssXml(xml, src.brand));
        } catch (err) {
          console.warn(
            `Feed fetch skipped (${src.url}):`,
            err instanceof Error ? err.message : String(err)
          );
        }
      }

      // Independent HTML backup for Lowara/Xylem newsroom so Google/Bing limits never halt updates
      if (!brandFilter || brandFilter === 'lowara') {
        const newsroomItems = await scrapeXylemNewsroom();
        if (newsroomItems.length > 0) {
          sourcesChecked += 1;
          pushUniqueItems(newsroomItems);
        }
      }

      collected.sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
      res.json({
        items: collected.slice(0, 60),
        fetchedCount: collected.length,
        sourcesChecked,
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'تعذر جلب التحديثات حالياً.',
      });
    }
  });

  // In-app article reader — extracts full readable text from allowed manufacturer/press URLs so users NEVER leave the app
  app.post('/api/article/read', async (req: Request, res: Response) => {
    try {
      const rawUrl = String(req.body?.url || '').trim();
      if (!rawUrl) {
        res.status(400).json({ error: 'رابط المقال غير متوفر.' });
        return;
      }
      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        res.status(400).json({ error: 'رابط المقال غير صالح.' });
        return;
      }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        res.status(400).json({ error: 'بروتوكول الرابط غير مدعوم.' });
        return;
      }
      if (!isAllowedArticleHost(parsed.hostname)) {
        res.json({
          fullText: null,
          externalOnly: true,
          sourceUrl: parsed.toString(),
          message:
            'هذا الخبر منشور على موقع إخباري خارجي؛ يمكنك فتحه مباشرة في المتصفح لقراءة النص الكامل.',
        });
        return;
      }

      let targetUrl = parsed.toString();
      if (parsed.hostname.toLowerCase().endsWith('news.google.com')) {
        const resolved = await tryResolveGoogleNewsUrl(targetUrl);
        if (!resolved) {
          res.json({
            fullText: null,
            externalOnly: true,
            sourceUrl: targetUrl,
            message:
              'النص الكامل محفوظ لدى الناشر الخارجي؛ اضغط زر «فتح المقال في المصدر» لقراءته مباشرة في المتصفح.',
          });
          return;
        }
        try {
          const resolvedParsed = new URL(resolved);
          if (
            (resolvedParsed.protocol !== 'https:' && resolvedParsed.protocol !== 'http:') ||
            !isAllowedArticleHost(resolvedParsed.hostname)
          ) {
            res.json({
              fullText: null,
              externalOnly: true,
              sourceUrl: resolved,
              message:
                'النص الكامل منشور لدى الناشر الخارجي؛ اضغط زر «فتح المقال في المصدر» لقراءته مباشرة.',
            });
            return;
          }
          targetUrl = resolvedParsed.toString();
        } catch {
          res.json({
            fullText: null,
            externalOnly: true,
            sourceUrl: targetUrl,
            message:
              'النص الكامل محفوظ لدى الناشر الخارجي؛ اضغط زر «فتح المقال في المصدر» لقراءته مباشرة في المتصفح.',
          });
          return;
        }
      }

      const resp = await fetch(targetUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(12000),
      });

      if (!resp.ok) {
        res.json({
          fullText: null,
          externalOnly: true,
          sourceUrl: targetUrl,
          message:
            'المصدر يطلب فتح الصفحة مباشرة في المتصفح لقراءة النص الكامل؛ اضغط «فتح المقال في المصدر» أدناه.',
        });
        return;
      }

      const html = await resp.text();
      const paragraphs = extractArticleParagraphs(html);
      if (paragraphs.length === 0) {
        res.json({
          fullText: null,
          externalOnly: true,
          sourceUrl: targetUrl,
          message:
            'الصفحة تعتمد على عرض تفاعلي في المتصفح؛ يمكنك فتح المقال مباشرة من الزر أدناه أو قراءة الملخص هنا.',
        });
        return;
      }

      const fullText = paragraphs.join('\n\n').slice(0, 4800);
      res.json({
        fullText,
        paragraphCount: paragraphs.length,
        sourceUrl: targetUrl,
      });
    } catch {
      res.json({
        fullText: null,
        externalOnly: true,
        sourceUrl: String(req.body?.url || '').trim(),
        message:
          'تعذر استخراج النص تلقائياً حالياً؛ يمكنك فتح المقال مباشرة من زر المصدر أدناه.',
      });
    }
  });

  // High-quality compressed PDF downloader strictly from official manufacturer hosts (xylem.com / xylect.com / weg.net)
  app.get('/api/catalog/download', async (req: Request, res: Response) => {
    const rawUrl = String(req.query.url || '').trim();
    const inlineMode = req.query.mode === 'view';
    if (!rawUrl) {
      res.status(400).json({ error: 'رابط الملف مفقود.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'رابط الملف غير صالح.' });
      return;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      res.status(400).json({ error: 'بروتوكول غير مسموح.' });
      return;
    }
    if (!isAllowedManufacturerHost(parsed.hostname)) {
      res.status(403).json({
        error: 'يُسمح بتنزيل المستندات من مواقع المصنعين الرسمية فقط.',
      });
      return;
    }

    const tmpDir = os.tmpdir();
    const stamp = crypto.randomBytes(6).toString('hex');
    const inPath = path.join(tmpDir, `mosaed_in_${stamp}.pdf`);
    const outPath = path.join(tmpDir, `mosaed_out_${stamp}.pdf`);

    try {
      const resp = await fetch(parsed.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        },
        signal: AbortSignal.timeout(25000),
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok || !contentType.toLowerCase().includes('pdf')) {
        res.status(422).json({
          error:
            'هذا الرابط يفتح بوابة اختيار تفاعلية في المصنع وليس ملف PDF مباشراً. اختر الملف PDF المطلوب من البوابة الرسمية.',
        });
        return;
      }

      const rawBuf = Buffer.from(await resp.arrayBuffer());
      if (rawBuf.length > 40 * 1024 * 1024) {
        res.status(413).json({ error: 'حجم الملف أكبر من الحد المسموح به للمعالجة السريعة.' });
        return;
      }

      const baseFileName = decodeURIComponent(parsed.pathname.split('/').pop() || 'catalog.pdf')
        .replace(/[^a-zA-Z0-9._-]/g, '_');
      const safeName = baseFileName.toLowerCase().endsWith('.pdf')
        ? baseFileName
        : `${baseFileName}.pdf`;

      let finalBuf = rawBuf;
      let compressed = false;

      // Compress PDF with Ghostscript /ebook preset (150 dpi, crisp vector text/curves, much smaller size)
      if (rawBuf.length > 250 * 1024) {
        await fs.promises.writeFile(inPath, rawBuf);
        try {
          await execFileAsync(
            'gs',
            [
              '-sDEVICE=pdfwrite',
              '-dCompatibilityLevel=1.5',
              '-dPDFSETTINGS=/ebook',
              '-dNOPAUSE',
              '-dQUIET',
              '-dBATCH',
              `-sOutputFile=${outPath}`,
              inPath,
            ],
            { timeout: 25000 }
          );
          const gsBuf = await fs.promises.readFile(outPath);
          if (gsBuf.length > 0 && gsBuf.length < rawBuf.length) {
            finalBuf = gsBuf;
            compressed = true;
          }
        } catch {
          // Graceful fallback to original high-quality PDF
        }
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `${inlineMode ? 'inline' : 'attachment'}; filename="${safeName}"`
      );
      res.setHeader('X-PDF-Compressed', compressed ? 'true' : 'false');
      res.setHeader('X-Original-Size', String(rawBuf.length));
      res.setHeader('X-Delivered-Size', String(finalBuf.length));
      res.send(finalBuf);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'تعذر تنزيل الملف حالياً.',
      });
    } finally {
      await fs.promises.unlink(inPath).catch(() => undefined);
      await fs.promises.unlink(outPath).catch(() => undefined);
    }
  });

  // Auto-discover & archive Lowara official English 50 Hz PDFs (Catalogs, Manuals, Technical Docs)
  app.get('/api/lowara/catalogs', async (_req: Request, res: Response) => {
    const discovered: Array<{ titleEn: string; url: string; sourcePage: string }> = [];
    const seen = new Set<string>();

    const pagesToScan = [
      'https://www.xylem.com/en-uk/brand/lowara/',
      'https://www.xylem.com/en-uk/resources/documentation/',
    ];

    for (const pageUrl of pagesToScan) {
      try {
        const resp = await fetch(pageUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
          signal: AbortSignal.timeout(10000),
        });
        if (!resp.ok) continue;
        const html = await resp.text();
        const matches = html.matchAll(/href="([^"]+\.pdf[^"]*)"/gi);
        for (const m of matches) {
          const rawUrl = m[1];
          // Reject policies, MSDS/SDS, unrelated Xylem brands, 60 Hz / NEMA / US, and non-English PDFs
          if (
            /policy|slavery|gender|tax|climate|governance|msds|sds|safety-data|flygt|nicavis|carbovis|miq-|sensor|refractomet|polarimet|60hz|60-hz|60_hz|nema|en-us|115v|460v|575v|north[-_ ]?america|\bul\b|\bcsa\b|spanish|swedish|norwegian|portuguese|german|french|italian|polish|turkish|russian|dutch|finnish|danish|czech|chinese|japanese|arabic|materiali|broschure|materiais|[-_](es|de|fr|it|sv|pt|pl|tr|ru|nl|fi|da|cs|no|zh|ja|ar)\.pdf/i.test(
              rawUrl
            )
          ) {
            continue;
          }
          // Strictly accept ONLY Lowara pump/submersible/motor/drive English PDFs
          if (
            !/lowara|e-sv|e-nsc|e-hm|e-sh|e-mp|e-ixp|e-gs|4gs|z6|z8|z10|z12|zr8|l4c|l6w|l8w|l10w|l12w|4os|hydrovar|ecocirc|scuba|domo|diwa|genyo|teknospeed|xylem-lowara/i.test(
              rawUrl
            )
          ) {
            continue;
          }
          const absUrl = rawUrl.startsWith('http') ? rawUrl : `https://www.xylem.com${rawUrl}`;
          let host = '';
          try {
            host = new URL(absUrl).hostname.toLowerCase();
          } catch {
            continue;
          }
          if (!isAllowedManufacturerHost(host)) continue;
          if (seen.has(absUrl)) continue;
          seen.add(absUrl);
          const fileName = decodeURIComponent(absUrl.split('/').pop() || 'Lowara Document')
            .replace(/\.pdf.*$/i, '')
            .replace(/[-_]+/g, ' ')
            .trim();
          discovered.push({
            titleEn: fileName || 'Lowara 50Hz PDF Catalog',
            url: absUrl,
            sourcePage: pageUrl,
          });
        }
      } catch {
        // Ignore transient network errors and still return verified base archive on client
      }
    }

    res.json({
      checkedAt: new Date().toISOString(),
      discovered: discovered.slice(0, 20),
    });
  });

  // Arabic translation endpoint
  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const text = String(req.body?.text || '').trim();
      if (!text) {
        res.status(400).json({ error: 'لا يوجد نص للترجمة.' });
        return;
      }
      const translatedText = await translateTextFree(text);
      res.json({ translatedText });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'تعذرت الترجمة الفورية الآن.';
      res.status(502).json({ error: message });
    }
  });

  // Arabic/English Text-to-Speech MP3 audio stream (works reliably inside preview iframes, iPhone Safari & Samsung Chrome)
  app.get('/api/tts', async (req: Request, res: Response) => {
    try {
      const bStart = '(^|[\\s،.؛:()\\[\\]«»"\'–—/\\-])';
      const bEnd = '(?=$|[\\s،.؛:()\\[\\]«»"\'–—/\\-])';
      const stripped = String(req.query.text || '')
        .replace(/https?:\/\/\S+/gi, ' ')
        .replace(/[*#_`~|•·]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const hasArabic = /[\u0600-\u06FF]/.test(stripped);
      const requestedLang = String(req.query.lang || '').toLowerCase();
      const lang = requestedLang === 'en' || (!requestedLang && !hasArabic) ? 'en' : 'ar';

      const trimAtWord = (str: string, maxChars: number) => {
        if (str.length <= maxChars) return str;
        const cut = str.lastIndexOf(' ', maxChars);
        return (cut >= 40 ? str.slice(0, cut) : str.slice(0, maxChars)).trim();
      };

      const applyTashkeel = (str: string) =>
        str
          .replace(
            new RegExp(`${bStart}(و|ف)?(ب|ل)?(ال)?تدفق(ها|ه|ات)?${bEnd}`, 'g'),
            (_m, pre, c = '', p = '', al = '', suf = '') => {
              const prep = p === 'ب' ? 'بِ' : p === 'ل' ? 'لِ' : p;
              return `${pre}${c}${prep}${al ? 'التَّدَفُّق' : 'تَدَفُّق'}${suf}`;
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

      const baseText = trimAtWord(stripped, 150);
      if (!baseText) {
        res.status(400).json({ error: 'لا يوجد نص للنطق.' });
        return;
      }

      const primaryText = lang === 'ar' ? applyTashkeel(baseText) : baseText;
      const fallbackPlainText = trimAtWord(
        stripped.replace(/[\u064B-\u065F\u0670]/g, ''),
        125
      );

      const fetchTtsAudio = async (textToSpeak: string, clientId: 'tw-ob' | 'gtx') => {
        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=${clientId}&q=${encodeURIComponent(textToSpeak)}`;
        const resp = await fetch(ttsUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          },
          signal: AbortSignal.timeout(10000),
        });
        const ct = (resp.headers.get('content-type') || '').toLowerCase();
        if (!resp.ok || !ct.includes('audio')) return null;
        const buf = Buffer.from(await resp.arrayBuffer());
        return buf.length > 200 ? buf : null;
      };

      const buf =
        (await fetchTtsAudio(primaryText, 'tw-ob')) ||
        (await fetchTtsAudio(fallbackPlainText, 'gtx')) ||
        (await fetchTtsAudio(fallbackPlainText, 'tw-ob'));

      if (!buf) {
        res.status(502).json({ error: 'تعذر توليد الصوت حالياً.' });
        return;
      }

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      const rangeHeader = String(req.headers.range || '');
      if (rangeHeader) {
        const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
        if (match) {
          const start = match[1] ? Number(match[1]) : 0;
          const end = match[2] ? Math.min(Number(match[2]), buf.length - 1) : buf.length - 1;
          if (start >= 0 && start <= end && end < buf.length) {
            const slice = buf.subarray(start, end + 1);
            res.status(206);
            res.setHeader('Content-Range', `bytes ${start}-${end}/${buf.length}`);
            res.setHeader('Content-Length', String(slice.length));
            res.send(slice);
            return;
          }
        }
      }

      res.setHeader('Content-Length', String(buf.length));
      res.send(buf);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'تعذر تشغيل الصوت حالياً.',
      });
    }
  });

  // Keyless on-demand concise Arabic summary for products, catalogs, exhibitions, and news
  app.post('/api/summarize-yemen', async (req: Request, res: Response) => {
    try {
      const { brand, kind, title, content } = req.body || {};
      const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim();
      const cleanContent = String(content || '').replace(/\s+/g, ' ').trim();

      if (!cleanTitle && !cleanContent) {
        res.status(400).json({ error: 'لا يوجد محتوى للتلخيص.' });
        return;
      }

      const brandLabel = brand === 'lowara' ? 'لوارا (Lowara · Xylem)' : 'ويج (WEG)';
      const kindIntro =
        kind === 'exhibition'
          ? `ملخص مشاركة ${brandLabel} في المعرض`
          : kind === 'case_study'
            ? `ملخص دراسة الحالة والنشرة من ${brandLabel}`
            : kind === 'product'
              ? `ملخص التطبيق للمنتج من ${brandLabel}`
              : `ملخص التحديث الرسمي من ${brandLabel}`;

      // Extract notable technical codes/models (50 Hz / IEC)
      const combined = `${cleanTitle} ${cleanContent}`;
      const modelMatches = [
        ...new Set(
          combined.match(
            /\b(CFW\d+[A-Z]?|SSW\d+|W\d{2}(?:\s+Prime)?|W80(?:\s+AXgen)?|W51(?:\s+HD)?|Z\d{1,2}[A-Z]?|ZN\d|ZR\d|L\d{1,2}[WC]|4OS|4GS|e-[A-Z]{2,3}|hydrovar\s*X|Xylect|IE[345]|50\s*Hz|IP\d{2}|VFD)\b/gi
          ) || []
        ),
      ].slice(0, 8);

      // Keep top 2–3 informative sentences for concise translation
      const sentences = cleanContent
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 25);
      const sourceSnippet = (sentences.slice(0, 3).join(' ') || cleanContent).slice(0, 650);

      let translatedCore = '';
      if (sourceSnippet) {
        try {
          translatedCore = await translateTextFree(sourceSnippet);
        } catch {
          translatedCore = '';
        }
      }

      let translatedTitle = '';
      if (cleanTitle && !/[\u0600-\u06FF]/.test(cleanTitle)) {
        try {
          translatedTitle = await translateTextFree(cleanTitle.slice(0, 220));
        } catch {
          translatedTitle = '';
        }
      }

      const usageHint =
        brand === 'lowara'
          ? kind === 'exhibition'
            ? 'يفيد الموزع في متابعة أحدث حلول الضخ المعروضة وتجهيز العروض الفنية للعملاء.'
            : 'تطبيق عملي: مناسب لمشاريع المياه والآبار العميقة، الرفع في المباني والفنادق، والري الزراعي بكفاءة عالية بنظام 50 هرتز.'
          : kind === 'exhibition'
            ? 'يفيد الموزع في الاطلاع على أحدث أنظمة التشغيل والتحكم التي تعرضها ويج عالمياً.'
            : 'تطبيق عملي: مناسب للمصانع والمقاولات ومضخات المياه والزراعة مع توفير الطاقة وحماية المحركات بنظام 50 هرتز / IEC.';

      const lines: string[] = [
        `${kindIntro}${translatedTitle ? `: ${translatedTitle}` : cleanTitle ? `: ${cleanTitle}` : ''}`,
      ];
      if (translatedCore) {
        lines.push(`الفكرة الأساسية:\n${translatedCore}`);
      } else if (cleanContent) {
        lines.push(`الفكرة الأساسية:\n${sourceSnippet}`);
      }
      if (modelMatches.length > 0) {
        lines.push(`أبرز السلاسل والمواصفات: ${modelMatches.join('، ')}`);
      }
      lines.push(usageHint);

      res.json({ summaryAr: lines.join('\n\n') });
    } catch {
      res.status(500).json({ error: 'تعذر تجهيز الملخص حالياً، يمكنك استخدام زر الترجمة.' });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const candidateDist = fs.existsSync(path.resolve(__dirname, 'dist'))
      ? path.resolve(__dirname, 'dist')
      : path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(candidateDist)) {
      app.use(
        express.static(candidateDist, {
          setHeaders(res, filePath) {
            const name = path.basename(filePath).toLowerCase();
            if (
              name === 'index.html' ||
              name === 'sw.js' ||
              name === 'registersw.js' ||
              name === 'version.json' ||
              name === 'live-feeds.json' ||
              name === 'manifest.webmanifest' ||
              name.startsWith('workbox-')
            ) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
              res.setHeader('Pragma', 'no-cache');
              res.setHeader('Expires', '0');
            }
          },
        })
      );
      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(path.join(candidateDist, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`مساعد الموزع يعمل على http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
