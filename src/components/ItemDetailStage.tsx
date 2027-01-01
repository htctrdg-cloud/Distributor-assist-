import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Languages,
  Loader2,
  MapPin,
  Presentation,
  X,
} from 'lucide-react';
import { KIND_LABELS, type BrandId, type FeedItem, type LowaraCatalogItem } from '../types/feed';
import { VoicePlayerButton } from './VoicePlayerButton';
import {
  isJsonResponse,
  summarizeClientFallback,
  translateClientFallback,
} from '../lib/staticFallback';

export type ShowcaseEntry =
  | { entryType: 'feed'; data: FeedItem }
  | { entryType: 'catalog'; data: LowaraCatalogItem };

interface ItemDetailStageProps {
  entry: ShowcaseEntry;
  brand: BrandId;
  accentColor: string;
  index: number;
  total: number;
  layoutMode?: 'page' | 'split' | 'modal';
  onPrev: () => void;
  onNext: () => void;
  onUpdateItem: (id: string, patch: Partial<FeedItem>) => void;
  onUpdateCatalog: (id: string, patch: Partial<LowaraCatalogItem>) => void;
  onClose?: () => void;
}

export const ItemDetailStage: React.FC<ItemDetailStageProps> = ({
  entry,
  brand,
  accentColor,
  index,
  total,
  layoutMode = 'page',
  onPrev,
  onNext,
  onUpdateItem,
  onUpdateCatalog,
  onClose,
}) => {
  const [readingFull, setReadingFull] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [externalArticleUrl, setExternalArticleUrl] = useState<string | null>(null);

  const isCatalog = entry.entryType === 'catalog';
  const feedItem = entry.entryType === 'feed' ? entry.data : null;
  const catalogItem = entry.entryType === 'catalog' ? entry.data : null;

  const entryId = entry.data.id;
  const sourceUrl = feedItem ? feedItem.sourceUrl : catalogItem!.url;
  const titleAr = feedItem ? feedItem.titleAr || feedItem.titleEn : catalogItem!.titleAr;
  const titleEn = entry.data.titleEn;
  const translatedAr = entry.data.translatedAr;
  const yemenSummaryAr = entry.data.yemenSummaryAr;
  const isDirectPdf = /\.pdf(\?|$)/i.test(sourceUrl);

  useEffect(() => {
    setInfoMsg('');
    setErrorMsg('');
    setExternalArticleUrl(null);
  }, [entryId]);

  const handleLoadFullArticle = async () => {
    if (!feedItem || feedItem.fullTextEn) return;
    setReadingFull(true);
    setErrorMsg('');
    setInfoMsg('');
    setExternalArticleUrl(null);
    try {
      const resp = await fetch('/api/article/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: feedItem.sourceUrl }),
      });
      if (!isJsonResponse(resp)) {
        setExternalArticleUrl(feedItem.sourceUrl);
        setInfoMsg('التفاصيل الأساسية متاحة أعلاه مباشرة — أو افتح المقال الكامل في المصدر.');
        return;
      }
      const data = (await resp.json()) as {
        fullText?: string | null;
        externalOnly?: boolean;
        sourceUrl?: string;
        message?: string;
        error?: string;
      };
      if (data.fullText) {
        onUpdateItem(entryId, { fullTextEn: data.fullText });
        setInfoMsg('تم تحميل النص الكامل — يمكنك الآن ترجمته أو تلخيصه.');
        return;
      }
      if (data.externalOnly) {
        setExternalArticleUrl(data.sourceUrl || feedItem.sourceUrl);
        setInfoMsg(
          data.message || 'اضغط الزر أدناه لفتح المقال الكامل مباشرة في المتصفح.'
        );
        return;
      }
      if (!resp.ok) {
        throw new Error(data.error || 'تعذر جلب تفاصيل المقال كاملة حالياً.');
      }
    } catch (err) {
      setExternalArticleUrl(feedItem.sourceUrl);
      setInfoMsg(
        err instanceof Error
          ? `${err.message} يمكنك فتح المقال مباشرة من الزر أدناه.`
          : 'يمكنك فتح المقال الكامل مباشرة من الزر أدناه.'
      );
    } finally {
      setReadingFull(false);
    }
  };

  const translateEntryText = async (): Promise<string> => {
    const text = feedItem
      ? [
          feedItem.titleEn,
          feedItem.exhibitionShowcaseEn || '',
          feedItem.fullTextEn || feedItem.excerptEn,
        ]
          .filter(Boolean)
          .join('. ')
      : [catalogItem!.titleEn, catalogItem!.descriptionEn].filter(Boolean).join('. ');

    let translatedText = '';
    try {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (isJsonResponse(resp) && resp.ok) {
        const data = (await resp.json()) as { translatedText?: string };
        translatedText = (data.translatedText || '').trim();
      }
    } catch {
      // Ignore server failure and fall through to direct browser translation
    }
    if (!translatedText) {
      translatedText = await translateClientFallback(text);
    }
    if (feedItem) {
      onUpdateItem(entryId, { translatedAr: translatedText });
    } else {
      onUpdateCatalog(entryId, { translatedAr: translatedText });
    }
    return translatedText;
  };

  const handleTranslate = async () => {
    if (translatedAr && !(feedItem?.fullTextEn && translatedAr.length < 300)) return;
    setTranslating(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await translateEntryText();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذرت الترجمة حالياً.');
    } finally {
      setTranslating(false);
    }
  };

  const handleSummarize = async () => {
    if (yemenSummaryAr) return;
    setSummarizing(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const payload = feedItem
        ? {
            brand,
            kind: feedItem.kind,
            title: feedItem.titleEn,
            content: [
              feedItem.exhibitionLocation || '',
              feedItem.exhibitionShowcaseEn || '',
              feedItem.fullTextEn || feedItem.excerptEn,
            ]
              .filter(Boolean)
              .join('\n'),
            sourceUrl,
          }
        : {
            brand,
            kind: 'product',
            title: catalogItem!.titleEn,
            content: `${catalogItem!.series ? `Series: ${catalogItem!.series}\n` : ''}${catalogItem!.descriptionEn}`,
            sourceUrl,
          };

      const resp = await fetch('/api/summarize-yemen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let summaryAr = '';
      if (isJsonResponse(resp)) {
        const data = (await resp.json()) as { summaryAr?: string; error?: string };
        if (!resp.ok || !data.summaryAr) {
          throw new Error(data.error || 'تعذر إنشاء الملخص حالياً.');
        }
        summaryAr = data.summaryAr;
      } else {
        summaryAr = await summarizeClientFallback({
          brand,
          kind: payload.kind,
          title: payload.title,
          content: payload.content,
        });
      }
      if (feedItem) {
        onUpdateItem(entryId, { yemenSummaryAr: summaryAr });
      } else {
        onUpdateCatalog(entryId, { yemenSummaryAr: summaryAr });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر إنشاء الملخص حالياً.');
    } finally {
      setSummarizing(false);
    }
  };

  const handleCompressedDownload = async () => {
    if (!catalogItem) return;
    setDownloading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const resp = await fetch(
        `/api/catalog/download?url=${encodeURIComponent(catalogItem.url)}`
      );
      const cType = (resp.headers.get('content-type') || '').toLowerCase();
      if (!resp.ok || !cType.includes('application/pdf')) {
        // Static Firebase Hosting fallback: trigger direct official manufacturer PDF link
        const directLink = document.createElement('a');
        directLink.href = catalogItem.url;
        directLink.target = '_blank';
        directLink.rel = 'noreferrer';
        document.body.appendChild(directLink);
        directLink.click();
        directLink.remove();
        setInfoMsg('تم فتح ملف الـ PDF الرسمي مباشرة من موقع المصنع.');
        return;
      }
      const blob = await resp.blob();
      const origSize = Number(resp.headers.get('X-Original-Size') || '0');
      const finalSize = Number(resp.headers.get('X-Delivered-Size') || '0');
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = `${catalogItem.series.replace(/[^a-zA-Z0-9_-]/g, '_') || 'catalog'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(dlUrl);
      if (origSize > finalSize && finalSize > 0) {
        const savedPct = Math.round(((origSize - finalSize) / origSize) * 100);
        setInfoMsg(`تم تنزيل الملف مضغوطاً بجودة عالية (توفير ${savedPct}% من الحجم).`);
      } else {
        setInfoMsg('تم تنزيل الملف بجودة عالية داخل جهازك.');
      }
    } catch {
      const targetUrl = catalogItem.url || catalogItem.backupUrl || '';
      if (targetUrl) {
        const directLink = document.createElement('a');
        directLink.href = targetUrl;
        directLink.target = '_blank';
        directLink.rel = 'noreferrer';
        document.body.appendChild(directLink);
        directLink.click();
        directLink.remove();
        setInfoMsg('تم فتح ملف الـ PDF الرسمي مباشرة كمسار بديل.');
      } else {
        setErrorMsg('تعذر تنزيل الملف حالياً.');
      }
    } finally {
      setDownloading(false);
    }
  };

  const nativeArabicText = feedItem
    ? [
        feedItem.titleAr || '',
        feedItem.exhibitionShowcaseAr || '',
        feedItem.excerptAr || '',
      ]
        .filter(Boolean)
        .join('. ')
    : `${catalogItem!.titleAr}. ${catalogItem!.descriptionAr}`;

  const hasArabicTranslationOrBody = Boolean(
    (translatedAr && /[\u0600-\u06FF]/.test(translatedAr)) ||
      (feedItem
        ? feedItem.excerptAr && /[\u0600-\u06FF]/.test(feedItem.excerptAr)
        : catalogItem!.descriptionAr && /[\u0600-\u06FF]/.test(catalogItem!.descriptionAr))
  );

  // Audio ALWAYS prioritizes the Arabic translation of the English source
  const speechText =
    translatedAr ||
    (/[\u0600-\u06FF]/.test(nativeArabicText) ? nativeArabicText : '') ||
    yemenSummaryAr ||
    nativeArabicText ||
    (feedItem ? feedItem.titleEn : catalogItem!.titleEn);

  const handlePrepareArabicSpeech = async (): Promise<string> => {
    if (translatedAr && /[\u0600-\u06FF]/.test(translatedAr)) return translatedAr;
    setTranslating(true);
    setErrorMsg('');
    try {
      const ar = await translateEntryText();
      return ar;
    } catch {
      if (yemenSummaryAr) return yemenSummaryAr;
      return speechText;
    } finally {
      setTranslating(false);
    }
  };

  const summaryBtnClass =
    brand === 'lowara'
      ? 'bg-[#005B78] hover:bg-[#004961] text-white'
      : 'bg-[#262B31] hover:bg-[#191D22] text-white';

  const progressPct = total > 0 ? Math.round(((index + 1) / total) * 100) : 0;

  const articleSizeClass =
    layoutMode === 'modal'
      ? 'max-h-[88dvh] min-h-0'
      : layoutMode === 'split'
        ? 'h-full min-h-0'
        : '';

  const bodyScrollClass =
    layoutMode === 'page'
      ? 'p-4 sm:p-5 space-y-3.5'
      : 'p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 overscroll-contain space-y-3.5';

  return (
    <article
      className={`rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-[0_8px_28px_rgba(11,37,69,0.08)] flex flex-col ${articleSizeClass}`}
    >
      {/* Slim progress indicator bar */}
      <div className="h-1 w-full bg-slate-100 shrink-0">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: accentColor }}
        />
      </div>

      {/* Top deck control strip */}
      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] min-w-0">
          {isCatalog ? (
            <>
              <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
              <span className="font-bold truncate" style={{ color: accentColor }}>
                {catalogItem!.series}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-500 truncate">{catalogItem!.formatLabel}</span>
            </>
          ) : (
            <>
              <span className="font-bold shrink-0" style={{ color: accentColor }}>
                {brand === 'lowara' ? 'لوارا' : 'ويج'}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className={`${KIND_LABELS[feedItem!.kind].textClass} truncate`}>
                {KIND_LABELS[feedItem!.kind].label}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-[11px] text-slate-500 tabular-nums hidden sm:inline">
                {(feedItem!.publishedAt || String(feedItem!.year)).slice(0, 10)}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-bold text-slate-500 tabular-nums px-1">
            {index + 1} / {total}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-[#0B2545] cursor-pointer"
              aria-label="إغلاق التفاصيل"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Reading body (full natural flow on mobile page, internal scroll in split-pane / modal) */}
      <div className={bodyScrollClass}>
        {feedItem?.imageUrl && (
          <div className="aspect-[16/8] sm:aspect-[21/9] w-full rounded-2xl bg-slate-100 overflow-hidden">
            <img
              src={feedItem.imageUrl}
              alt={titleAr}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <h3
            dir={/[\u0600-\u06FF]/.test(titleAr) ? 'rtl' : 'ltr'}
            className={`text-lg sm:text-xl font-bold text-[#0B2545] leading-snug break-words ${
              /[\u0600-\u06FF]/.test(titleAr) ? 'text-right' : 'text-left'
            }`}
          >
            {titleAr}
          </h3>
          {titleAr !== titleEn && (
            <p className="text-xs text-slate-500 leading-snug break-words text-left" dir="ltr">
              {titleEn}
            </p>
          )}
        </div>

        {/* Exhibition Showcase Block */}
        {feedItem?.kind === 'exhibition' &&
          (feedItem.exhibitionLocation ||
            feedItem.exhibitionShowcaseAr ||
            feedItem.exhibitionShowcaseEn) && (() => {
            const showcaseText = feedItem.exhibitionShowcaseAr || feedItem.exhibitionShowcaseEn || '';
            const showcaseIsArabic = /[\u0600-\u06FF]/.test(showcaseText);
            const locText = feedItem.exhibitionLocation || '';
            const locIsArabic = /[\u0600-\u06FF]/.test(locText);
            return (
              <div className="rounded-2xl bg-indigo-50/75 border border-indigo-200/80 p-3.5 text-xs space-y-2">
                {locText && (
                  <div className="flex items-center gap-1.5 text-indigo-900 font-semibold">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span dir={locIsArabic ? 'rtl' : 'ltr'} className={locIsArabic ? 'text-right' : 'text-left'}>
                      {locText}
                    </span>
                  </div>
                )}
                {showcaseText && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-950">
                      <Presentation className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                      <span>ماذا قدّمت أو عرضت:</span>
                    </div>
                    <p
                      dir={showcaseIsArabic ? 'rtl' : 'ltr'}
                      className={`text-slate-800 leading-relaxed break-words ${
                        showcaseIsArabic ? 'text-right' : 'text-left'
                      }`}
                    >
                      {showcaseText}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}

        {/* Product Specs Line */}
        {feedItem?.keySpecsAr && (
          <p className="text-[13px] font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 leading-relaxed">
            {feedItem.keySpecsAr}
          </p>
        )}

        {/* Main Arabic / English details */}
        {(() => {
          const mainText = feedItem ? feedItem.excerptAr || feedItem.excerptEn : catalogItem!.descriptionAr;
          const mainIsArabic = /[\u0600-\u06FF]/.test(mainText);
          return (
            <p
              dir={mainIsArabic ? 'rtl' : 'ltr'}
              className={`text-[15px] text-slate-800 leading-[1.9] break-words ${
                mainIsArabic ? 'text-right' : 'text-left'
              }`}
            >
              {mainText}
            </p>
          );
        })()}

        {/* Full extracted article text inside the app */}
        {feedItem?.fullTextEn && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-[13px] space-y-1.5">
            <div className="font-bold text-[#0B2545]">النص الكامل من المصدر:</div>
            <p className="text-slate-700 leading-[1.8] whitespace-pre-line" dir="ltr">
              {feedItem.fullTextEn}
            </p>
          </div>
        )}

        {/* In-app Arabic Translation */}
        {translatedAr && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-[14px] space-y-1.5">
            <div className="font-bold text-[#0B2545]">الترجمة العربية:</div>
            <p className="text-slate-800 leading-[1.9]">{translatedAr}</p>
          </div>
        )}

        {/* On-demand Yemen Market Summary */}
        {yemenSummaryAr && (
          <div className="rounded-2xl bg-sky-50/75 border border-sky-200 p-3.5 text-[14px] space-y-1.5">
            <div className="font-bold text-[#0B2545]">
              ملخص التطبيق للمنتج والفكرة:
            </div>
            <p className="text-slate-800 leading-[1.9] whitespace-pre-line">{yemenSummaryAr}</p>
          </div>
        )}

        {infoMsg && (
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl px-3 py-2">
            {infoMsg}
          </p>
        )}

        {errorMsg && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-3 py-2">
            {errorMsg}
          </p>
        )}

        {feedItem && externalArticleUrl && (
          <a
            href={externalArticleUrl}
            target="_blank"
            rel="noreferrer"
            className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 px-4 text-xs font-bold text-[#0B2545] transition-colors"
          >
            <span>فتح المقال في المصدر</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
          </a>
        )}

        {/* In-app actions row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
          {feedItem && !feedItem.fullTextEn && !externalArticleUrl && (
            <button
              type="button"
              onClick={() => void handleLoadFullArticle()}
              disabled={readingFull}
              className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 text-xs font-semibold text-[#0B2545] cursor-pointer disabled:opacity-60"
            >
              {readingFull ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileText className="w-3.5 h-3.5" style={{ color: accentColor }} />
              )}
              <span>{readingFull ? 'جاري تحميل التفاصيل...' : 'عرض تفاصيل أكثر'}</span>
            </button>
          )}

          {catalogItem && (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {isDirectPdf ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleCompressedDownload()}
                    disabled={downloading}
                    className="min-h-[42px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white text-center leading-snug cursor-pointer disabled:opacity-60"
                    style={{ backgroundColor: accentColor }}
                  >
                    {downloading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Download className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{downloading ? 'جاري الضغط والتحميل...' : 'تنزيل مضغوط (جودة عالية)'}</span>
                  </button>
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0B2545] text-center leading-snug"
                  >
                    <span>فتح PDF مباشر</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                  </a>
                  {catalogItem.backupUrl && (
                    <a
                      href={catalogItem.backupUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0B2545] text-center leading-snug"
                    >
                      <span>رابط بديل</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </a>
                  )}
                </>
              ) : (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-[#0B2545] text-center leading-snug"
                >
                  <span>بوابة التحميل الرسمية بالمصنع</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pinned action deck footer (Translation + Voice + Yemen Summary + Prev/Next flip) */}
      <div className="p-3.5 sm:px-5 border-t border-slate-100 bg-slate-50/70 space-y-2.5 shrink-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => void handleTranslate()}
            disabled={translating}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#0B2545] hover:bg-slate-50 cursor-pointer disabled:opacity-60"
          >
            {translating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Languages className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
            )}
            <span className="truncate">{translatedAr ? 'مترجم' : 'ترجمة'}</span>
          </button>

          <VoicePlayerButton
            id={`stage-speak-${entryId}`}
            text={speechText}
            label="استماع صوتي"
            compact
            onPrepareText={hasArabicTranslationOrBody ? undefined : handlePrepareArabicSpeech}
          />

          <button
            type="button"
            onClick={() => void handleSummarize()}
            disabled={summarizing}
            className={`col-span-2 sm:col-span-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${summaryBtnClass}`}
          >
            {summarizing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">
              {yemenSummaryAr
                ? 'تم التلخيص'
                : summarizing
                  ? 'جاري التلخيص...'
                  : 'ملخص التطبيق'}
            </span>
          </button>
        </div>

        {/* Deck Flip Navigation (Prev / Next) */}
        {total > 1 && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={onPrev}
              className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 text-xs font-bold text-[#0B2545] hover:bg-slate-100 active:scale-[0.99] transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 shrink-0" />
              <span>السابق</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-white active:scale-[0.99] transition-all cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
