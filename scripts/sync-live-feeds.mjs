// Standalone Node 22 sync script run by GitHub Actions (every 6 hours) and locally.
// Fetches official WEG & Lowara/Xylem feeds and writes public/live-feeds.json
// so EVERY user on ANY device receives identical live updates on static Firebase Hosting.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const OUT_PATH = path.resolve(process.cwd(), 'public', 'live-feeds.json');

function decodeXmlEntities(str) {
  return String(str || '')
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

function stripHtml(html) {
  return decodeXmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function unwrapBingRedirect(rawUrl) {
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

function classifyItemKind(title, text, categories = []) {
  const combined = `${title} ${text} ${categories.join(' ')}`.toLowerCase();
  if (
    /\b(case study|case-study|bulletin|whitepaper|application note|retrofits|modernise|modernisation|cement facility|pipeline management|supporting feed mills|tallest building|tallest residential tower|molino stucky)\b/.test(
      combined
    )
  ) {
    return 'case_study';
  }
  if (
    /\b(expo|exhibition|trade show|adipec|wetex|ifat|mce|mostra convegno|hillhead|press pack|energia|stand|hall|booth|showcase|unveil at|weftec)\b/.test(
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
    /\b(launch|new product|series|motor|pump|drive|inverter|vfd|soft starter|ie5|ie4|w22|w23|w51|w80|cfw|ssw|adl500|e-sv|e-nsc|e-hm|hydrovar|ecocirc|submersible|borehole|bess|duracoil|coating|gear|digital tool|plc)\b/.test(
      combined
    )
  ) {
    return 'product';
  }
  return 'news';
}

function parseRssXml(xml, brand) {
  const items = [];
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
    if (year < 2026 || !titleEn || !sourceUrl || !/^https?:\/\//i.test(sourceUrl)) continue;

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
      2000
    );

    if (
      brand === 'lowara' &&
      !/\b(lowara|xylem|hydrovar|ifat|mce|weftec|cornell|roper|evoqua|submersible|borehole|e-sv|e-nsc|e-hm|pump|water|spare parts)\b/i.test(
        `${titleEn} ${bestText}`
      )
    ) {
      continue;
    }

    if (
      brand === 'weg' &&
      !/\b(weg|cfw|ssw|w22|w23|w51|w80|plc|contactor|switchgear|breaker|motor|drive|inverter|generator|automation|energy|bess)\b/i.test(
        `${titleEn} ${bestText}`
      )
    ) {
      continue;
    }

    const kind = classifyItemKind(titleEn, bestText, catMatches);
    const hash = crypto.createHash('sha256').update(sourceUrl).digest('hex').slice(0, 16);

    items.push({
      id: `${brand}_${hash}`,
      brand,
      kind,
      titleEn,
      excerptEn: bestText || titleEn,
      ...(kind === 'exhibition' ? { exhibitionShowcaseEn: bestText.slice(0, 800) } : {}),
      sourceUrl,
      publishedAt: isValidDate ? parsedDate.toISOString() : new Date().toISOString(),
      year,
    });
  }

  return items;
}

async function scrapeXylemNewsroom() {
  const items = [];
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
    const seen = new Set();
    const linkMatches = html.matchAll(
      /<a[^>]+href="([^"]*\/about-xylem\/newsroom\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi
    );
    for (const m of linkMatches) {
      const rawHref = m[1];
      const titleEn = stripHtml(m[2]).slice(0, 240);
      if (titleEn.length < 22 || titleEn.length > 220) continue;
      if (/read more|view all|press kit|media contact|newsroom home/i.test(titleEn)) continue;
      const sourceUrl = rawHref.startsWith('http') ? rawHref : `https://www.xylem.com${rawHref}`;
      if (seen.has(sourceUrl) || /\/newsroom\/?$/i.test(sourceUrl)) continue;
      seen.add(sourceUrl);
      if (
        !/\b(xylem|lowara|water|pump|treatment|hydrovar|weftec|ifat|mce|sustain|digital|utility)\b/i.test(
          titleEn
        )
      ) {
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
    // skip silently
  }
  return items;
}

async function discoverLowaraCatalogs() {
  const discovered = [];
  const seen = new Set();
  const pages = [
    'https://www.xylem.com/en-uk/brand/lowara/',
    'https://www.xylem.com/en-uk/resources/documentation/',
  ];
  for (const pageUrl of pages) {
    try {
      const resp = await fetch(pageUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
        signal: AbortSignal.timeout(10000),
      });
      if (!resp.ok) continue;
      const html = await resp.text();
      for (const m of html.matchAll(/href="([^"]+\.pdf[^"]*)"/gi)) {
        const rawUrl = m[1];
        if (
          /policy|slavery|gender|tax|climate|governance|msds|sds|safety-data|flygt|nicavis|carbovis|miq-|sensor|refractomet|polarimet|60hz|60-hz|60_hz|nema|en-us|115v|460v|575v|north[-_ ]?america|\bul\b|\bcsa\b|spanish|swedish|norwegian|portuguese|german|french|italian|polish|turkish|russian|dutch|finnish|danish|czech|chinese|japanese|arabic|[-_](es|de|fr|it|sv|pt|pl|tr|ru|nl|fi|da|cs|no|zh|ja|ar)\.pdf/i.test(
            rawUrl
          )
        ) {
          continue;
        }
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
        if (!(host === 'xylem.com' || host.endsWith('.xylem.com'))) continue;
        if (seen.has(absUrl)) continue;
        seen.add(absUrl);
        const titleEn = decodeURIComponent(absUrl.split('/').pop() || 'Lowara Document')
          .replace(/\.pdf.*$/i, '')
          .replace(/[-_]+/g, ' ')
          .trim();
        discovered.push({ titleEn, url: absUrl, sourcePage: pageUrl });
      }
    } catch {
      // skip silently
    }
  }
  return discovered.slice(0, 30);
}

async function main() {
  const currentYear = Math.max(2027, new Date().getFullYear());
  const sources = [
    { brand: 'weg', url: 'https://wegpress.net/feed/' },
    { brand: 'weg', url: 'https://wegpress.net/feed/?paged=2' },
    { brand: 'weg', url: 'https://wegpress.net/feed/?paged=3' },
    { brand: 'weg', url: 'https://wegpress.net/feed/?paged=4' },
    { brand: 'weg', url: 'https://wegpress.net/feed/?paged=5' },
    { brand: 'weg', url: 'https://wegpress.net/category/case-studies/feed/' },
    { brand: 'weg', url: 'https://wegpress.net/category/press-pack/feed/' },
    { brand: 'weg', url: 'https://wegpress.net/category/opinion-piece/feed/' },
    {
      brand: 'weg',
      url: 'https://www.bing.com/news/search?q=WEG+motors+OR+CFW500+OR+W22&format=rss&setlang=en',
    },
    {
      brand: 'weg',
      url: 'https://www.bing.com/news/search?q=WEG+automation+OR+PLC+OR+contactor+OR+switchgear+OR+breaker&format=rss&setlang=en',
    },
    {
      brand: 'weg',
      url: `https://news.google.com/rss/search?q=%22WEG%22+(CFW500+OR+W22+OR+SSW900+OR+PLC+OR+contactor+OR+switchgear)+(2026+OR+${currentYear})&hl=en-US&gl=US&ceid=US:en`,
    },
    {
      brand: 'lowara',
      url: 'https://www.bing.com/news/search?q=Lowara+OR+Xylem+pumps&format=rss&setlang=en',
    },
    {
      brand: 'lowara',
      url: `https://news.google.com/rss/search?q=site:xylem.com+(lowara+OR+IFAT+OR+MCE+OR+WEFTEC+OR+hydrovar+OR+submersible+OR+acquisition)+(2026+OR+${currentYear})&hl=en-US&gl=US&ceid=US:en`,
    },
    {
      brand: 'lowara',
      url: `https://news.google.com/rss/search?q=%22Lowara%22+(2026+OR+${currentYear})&hl=en-US&gl=US&ceid=US:en`,
    },
  ];

  const collected = [];
  const seenUrls = new Set();
  const seenTitles = new Set();
  let sourcesChecked = 0;

  const pushUnique = (list) => {
    for (const item of list) {
      const normTitle = item.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const key = `${item.brand}:${normTitle}`;
      if (seenUrls.has(item.sourceUrl) || seenTitles.has(key)) continue;
      seenUrls.add(item.sourceUrl);
      seenTitles.add(key);
      collected.push(item);
    }
  };

  for (const src of sources) {
    try {
      const resp = await fetch(src.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MosaedDistributorSync/1.0)',
          Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
        },
        signal: AbortSignal.timeout(10000),
      });
      if (!resp.ok) continue;
      const xml = await resp.text();
      if (!xml.includes('<item')) continue;
      sourcesChecked += 1;
      pushUnique(parseRssXml(xml, src.brand));
    } catch {
      // continue with remaining sources
    }
  }

  const newsroom = await scrapeXylemNewsroom();
  if (newsroom.length > 0) {
    sourcesChecked += 1;
    pushUnique(newsroom);
  }

  const discoveredCatalogs = await discoverLowaraCatalogs();

  collected.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  // Preserve previous snapshot if all sources temporarily failed
  let finalItems = collected.slice(0, 80);
  if (finalItems.length === 0 && fs.existsSync(OUT_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
      if (Array.isArray(prev.items) && prev.items.length > 0) {
        finalItems = prev.items;
      }
    } catch {
      // ignore invalid previous file
    }
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  const payload = {
    updatedAt: new Date().toISOString(),
    sourcesChecked,
    count: finalItems.length,
    items: finalItems,
    discoveredCatalogs,
  };
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(
    `Synced ${finalItems.length} shared items (${finalItems.filter((i) => i.brand === 'lowara').length} lowara, ${finalItems.filter((i) => i.brand === 'weg').length} weg) & ${discoveredCatalogs.length} Lowara PDFs from ${sourcesChecked} sources -> public/live-feeds.json`
  );
}

main().catch((err) => {
  console.error('sync-live-feeds warning:', err instanceof Error ? err.message : String(err));
  process.exit(0);
});
