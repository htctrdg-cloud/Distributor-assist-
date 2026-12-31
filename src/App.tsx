import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Briefcase,
  HelpCircle,
  LogOut,
  Newspaper,
  Package,
  Presentation,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PWAInstallOverlays, PWAInstallPrompt } from './components/PWAInstallPrompt';
import { EntryLoginScreen } from './components/EntryLoginScreen';
import { BrandView } from './components/BrandView';
import { NewUpdatesModal } from './components/NewUpdatesModal';
import { AppGuideModal } from './components/AppGuideModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  fetchLatestFeedsClientFallback,
  fetchSharedLiveFeedsSnapshot,
  isJsonResponse,
} from './lib/staticFallback';
import { purgeAndCheckAppUpdateForRefresh } from './lib/appUpdater';
import {
  INITIAL_FEED_ITEMS,
  INITIAL_LOWARA_CATALOGS,
  INITIAL_WEG_CATALOGS,
  LOWARA_HERO_IMG,
  WEG_HERO_IMG,
  WEG_VFD_IMG,
} from './data/catalogData';
import type { BrandId, BrandTabKey, FeedItem, LowaraCatalogItem } from './types/feed';

const STORAGE_KEYS = {
  entered: 'mosaed_v3_entered_session',
  guideSeen: 'mosaed_v1_guide_seen',
  feed: 'mosaed_v9_feed_items',
  lowaraCatalogs: 'mosaed_v8_lowara_catalogs_direct_pdf',
  wegCatalogs: 'mosaed_v8_weg_catalogs_static_pdf',
  catalogSync: 'mosaed_v7_lowara_catalog_sync_50hz_en',
  feedSync: 'mosaed_v9_last_feed_sync',
};

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const AUTO_FEED_POLL_MS = 15 * 60 * 1000;

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function stableUrlSuffix(url: string): string {
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < url.length; i += 1) {
    const ch = url.charCodeAt(i);
    h1 = (h1 * 33) ^ ch;
    h2 = (h2 * 33) ^ (ch + i);
  }
  return `${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}`;
}

function normalizeFeedTitleKey(item: FeedItem): string {
  return `${item.brand}:${item.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;
}

function mergeFeedItems(existing: FeedItem[], incoming: FeedItem[]): FeedItem[] {
  const byId = new Map<string, FeedItem>();
  const existingTitles = new Set<string>();
  const existingUrls = new Set<string>();

  for (const item of existing) {
    byId.set(item.id, item);
    existingTitles.add(normalizeFeedTitleKey(item));
    existingUrls.add(item.sourceUrl);
  }

  for (const item of incoming) {
    const titleKey = normalizeFeedTitleKey(item);
    if (byId.has(item.id)) {
      // Preserve enriched local fields (e.g. Arabic translation, full text, summary)
      byId.set(item.id, { ...byId.get(item.id)!, ...item });
      continue;
    }
    if (existingTitles.has(titleKey)) continue;
    // Skip incoming live RSS item only if its exact unique article URL is already stored
    if (
      existingUrls.has(item.sourceUrl) &&
      !/^https:\/\/www\.xylem\.com\/en-uk\/(brand\/lowara\/?)?$/i.test(item.sourceUrl)
    ) {
      continue;
    }
    const finalId = item.id || `${item.brand}_${stableUrlSuffix(item.sourceUrl + item.titleEn)}`;
    byId.set(finalId, { ...item, id: finalId });
    existingTitles.add(titleKey);
    existingUrls.add(item.sourceUrl);
  }

  return [...byId.values()].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

function mergeCatalogs(
  existing: LowaraCatalogItem[],
  discovered: Array<{ titleEn: string; url: string; sourcePage: string }>
): { merged: LowaraCatalogItem[]; addedCount: number } {
  const byUrl = new Map<string, LowaraCatalogItem>();
  for (const cat of existing) {
    byUrl.set(cat.url, cat);
  }
  let addedCount = 0;
  const nowIso = new Date().toISOString();

  for (const doc of discovered) {
    if (!doc.url || byUrl.has(doc.url)) continue;
    const id = `cat_auto_${Math.abs(
      Array.from(doc.url).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
    )}`;
    byUrl.set(doc.url, {
      id,
      brand: 'lowara',
      titleAr: doc.titleEn,
      titleEn: doc.titleEn,
      series: 'ملف رسمي مؤرشف',
      descriptionAr: 'ملف كتالوج رسمي PDF اكتُشف وأُؤرشف تلقائياً من صفحة لوارا الرسمية على موقع Xylem.',
      descriptionEn: `Official Lowara PDF catalog auto-discovered from ${doc.sourcePage}.`,
      url: doc.url,
      formatLabel: 'PDF رسمي',
      archivedAt: nowIso,
      isAutoDiscovered: true,
    });
    addedCount += 1;
  }

  return { merged: [...byUrl.values()], addedCount };
}

function hydrateCatalogList(
  storageKey: string,
  defaults: LowaraCatalogItem[]
): LowaraCatalogItem[] {
  const saved = readStorageJson<LowaraCatalogItem[]>(storageKey, []);
  if (!saved.length) return defaults;
  const byId = new Map<string, LowaraCatalogItem>();
  const defaultUrls = new Set<string>();
  for (const c of defaults) {
    byId.set(c.id, c);
    defaultUrls.add(c.url);
  }
  for (const c of saved) {
    if (byId.has(c.id)) {
      byId.set(c.id, { ...byId.get(c.id)!, ...c });
    } else if (c.isAutoDiscovered && !defaultUrls.has(c.url)) {
      byId.set(c.id, c);
    }
  }
  return [...byId.values()];
}

function AppContent() {
  const isOnline = useOnlineStatus();
  const pwa = usePWAInstall();
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.entered) === '1';
    } catch {
      return false;
    }
  });
  const [activeSelection, setActiveSelection] = useState<{
    brand: BrandId;
    tab: BrandTabKey;
    itemId?: string | null;
  } | null>(null);

  const [feedItems, setFeedItems] = useState<FeedItem[]>(() =>
    mergeFeedItems(INITIAL_FEED_ITEMS, readStorageJson<FeedItem[]>(STORAGE_KEYS.feed, []))
  );
  const [lowaraCatalogs, setLowaraCatalogs] = useState<LowaraCatalogItem[]>(() =>
    hydrateCatalogList(STORAGE_KEYS.lowaraCatalogs, INITIAL_LOWARA_CATALOGS)
  );
  const [wegCatalogs, setWegCatalogs] = useState<LowaraCatalogItem[]>(() =>
    hydrateCatalogList(STORAGE_KEYS.wegCatalogs, INITIAL_WEG_CATALOGS)
  );
  const [lastCatalogSync, setLastCatalogSync] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.catalogSync);
    } catch {
      return null;
    }
  });

  const [refreshingBrand, setRefreshingBrand] = useState<BrandId | null>(null);
  const [globalRefreshing, setGlobalRefreshing] = useState(false);
  const [syncingCatalogs, setSyncingCatalogs] = useState(false);
  const [notice, setNotice] = useState('');
  const [newArrivals, setNewArrivals] = useState<FeedItem[]>([]);
  const [updatesModalOpen, setUpdatesModalOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [updateBanner, setUpdateBanner] = useState<string | null>(null);
  const feedItemsRef = React.useRef<FeedItem[]>(feedItems);
  const autoCheckingRef = React.useRef(false);

  useEffect(() => {
    const onUpdating = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: string }>).detail;
      setUpdateBanner(
        detail?.message || 'تم العثور على تحديث جديد — جارٍ تحديث التطبيق تلقائياً...'
      );
    };
    window.addEventListener('mosaed-app-updating', onUpdating);
    return () => window.removeEventListener('mosaed-app-updating', onUpdating);
  }, []);

  useEffect(() => {
    feedItemsRef.current = feedItems;
  }, [feedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.feed, JSON.stringify(feedItems));
    } catch {
      // Ignore quota errors
    }
  }, [feedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lowaraCatalogs, JSON.stringify(lowaraCatalogs));
    } catch {
      // Ignore quota errors
    }
  }, [lowaraCatalogs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wegCatalogs, JSON.stringify(wegCatalogs));
    } catch {
      // Ignore quota errors
    }
  }, [wegCatalogs]);

  useEffect(() => {
    if (!lastCatalogSync) return;
    try {
      localStorage.setItem(STORAGE_KEYS.catalogSync, lastCatalogSync);
    } catch {
      // Ignore quota errors
    }
  }, [lastCatalogSync]);

  const syncLowaraCatalogs = useCallback(async (silent = false): Promise<number> => {
    if (!navigator.onLine) {
      if (!silent) {
        setNotice('لا يوجد اتصال بالإنترنت حالياً؛ يتم عرض الكتالوجات المؤرشفة محلياً.');
      }
      return 0;
    }
    setSyncingCatalogs(true);
    try {
      let discovered: Array<{ titleEn: string; url: string; sourcePage: string }> = [];
      let checkedAt: string | undefined;
      try {
        const resp = await fetch('/api/lowara/catalogs');
        if (resp.ok && isJsonResponse(resp)) {
          const data = (await resp.json()) as {
            checkedAt?: string;
            discovered?: Array<{ titleEn: string; url: string; sourcePage: string }>;
          };
          discovered = data.discovered || [];
          checkedAt = data.checkedAt;
        }
      } catch {
        // Fall through to shared snapshot below
      }
      if (discovered.length === 0) {
        const shared = await fetchSharedLiveFeedsSnapshot('lowara');
        discovered = shared.discoveredCatalogs || [];
        checkedAt = checkedAt || shared.updatedAt;
      }
      let added = 0;
      setLowaraCatalogs((prev) => {
        const result = mergeCatalogs(prev, discovered);
        added = result.addedCount;
        return result.merged;
      });
      setLastCatalogSync(checkedAt || new Date().toISOString());
      if (!silent) {
        setNotice(
          added > 0
            ? `تمت أرشفة ${added} كتالوجات جديدة من موقع لوارا الرسمي.`
            : 'أرشيف كتالوجات لوارا محدّث ولا توجد ملفات جديدة حالياً.'
        );
      }
      return added;
    } catch {
      if (!silent) {
        setNotice('تعذر الاتصال بموقع لوارا حالياً؛ الكتالوجات المؤرشفة متاحة.');
      }
      return 0;
    } finally {
      setSyncingCatalogs(false);
    }
  }, []);

  // Silently auto-check & archive Lowara official catalogs when stale (> 12h) or never checked
  useEffect(() => {
    const lastTs = lastCatalogSync ? new Date(lastCatalogSync).getTime() : 0;
    const isStale = !lastTs || Number.isNaN(lastTs) || Date.now() - lastTs > TWELVE_HOURS_MS;
    if (isOnline && isStale) {
      void syncLowaraCatalogs(true);
    }
  }, [isOnline, lastCatalogSync, syncLowaraCatalogs]);

  // Automatic silent live check for BOTH Lowara & WEG 2026–2027+ announcements -> pops up NewUpdatesModal when genuinely new items appear
  const checkAllLatestSilently = useCallback(async () => {
    if (!navigator.onLine || autoCheckingRef.current) return;
    autoCheckingRef.current = true;
    try {
      const current = feedItemsRef.current;
      const existingUrls = current.map((i) => i.sourceUrl);
      const existingTitleKeys = new Set(
        current.map(
          (i) => `${i.brand}:${i.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`
        )
      );
      const existingUrlSet = new Set(existingUrls);

      // 1) Always load the centrally synced shared snapshot (/live-feeds.json) so ALL users on ALL devices stay in sync
      const sharedSnap = await fetchSharedLiveFeedsSnapshot();
      let liveItems: FeedItem[] = [];
      let checkedAt: string | undefined = sharedSnap.updatedAt;
      try {
        const resp = await fetch('/api/feed/latest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ existingUrls }),
        });
        if (resp.ok && isJsonResponse(resp)) {
          const data = (await resp.json()) as {
            items?: FeedItem[];
            checkedAt?: string;
            sourcesChecked?: number;
          };
          liveItems = data.items || [];
          checkedAt = data.checkedAt || checkedAt;
          if (liveItems.length === 0 && data.sourcesChecked === 0 && sharedSnap.items.length === 0) {
            liveItems = await fetchLatestFeedsClientFallback();
          }
        } else if (sharedSnap.items.length === 0) {
          liveItems = await fetchLatestFeedsClientFallback();
          checkedAt = new Date().toISOString();
        }
      } catch {
        if (sharedSnap.items.length === 0) {
          liveItems = await fetchLatestFeedsClientFallback();
          checkedAt = new Date().toISOString();
        }
      }

      const incomingItems = [...sharedSnap.items, ...liveItems];
      const seenIncoming = new Set<string>();
      const freshItems = incomingItems.filter((it) => {
        const key = `${it.brand}:${it.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;
        if (seenIncoming.has(key) || seenIncoming.has(it.sourceUrl)) return false;
        seenIncoming.add(key);
        seenIncoming.add(it.sourceUrl);
        return !existingUrlSet.has(it.sourceUrl) && !existingTitleKeys.has(key);
      });

      if (checkedAt) {
        try {
          localStorage.setItem(STORAGE_KEYS.feedSync, checkedAt);
        } catch {
          // ignore
        }
      }

      if (freshItems.length > 0) {
        setFeedItems((prev) => mergeFeedItems(prev, freshItems));
        setNewArrivals((prev) => {
          const seen = new Set(prev.map((i) => i.sourceUrl));
          return [...freshItems.filter((i) => !seen.has(i.sourceUrl)), ...prev];
        });
        setUpdatesModalOpen(true);
      }
    } catch {
      // Ignore silent background check errors
    } finally {
      autoCheckingRef.current = false;
    }
  }, []);

  // Auto-check on entry, when regaining internet, and every 15 minutes while app is open
  useEffect(() => {
    if (!hasEntered || !isOnline) return;
    const initTimer = window.setTimeout(() => {
      void checkAllLatestSilently();
    }, 1500);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkAllLatestSilently();
      }
    }, AUTO_FEED_POLL_MS);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [hasEntered, isOnline, checkAllLatestSilently]);

  const handleRefreshBrand = useCallback(
    async (brand: BrandId) => {
      if (!navigator.onLine) {
        setNotice('لا يوجد اتصال بالإنترنت؛ يتم عرض البيانات المحفوظة على جهازك.');
        return;
      }
      setRefreshingBrand(brand);
      setNotice('');
      try {
        // Clear stale cache storage and verify app version first so updates activate immediately
        const willReloadForAppUpdate = await purgeAndCheckAppUpdateForRefresh();
        if (willReloadForAppUpdate) {
          setNotice('تم العثور على تحديث جديد للتطبيق — جارٍ التحديث تلقائياً...');
          return;
        }

        const current = feedItemsRef.current;
        const existingUrls = current.filter((i) => i.brand === brand).map((i) => i.sourceUrl);
        const existingTitleKeys = new Set(
          current
            .filter((i) => i.brand === brand)
            .map((i) => i.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim())
        );
        const existingUrlSet = new Set(existingUrls);

        const sharedSnap = await fetchSharedLiveFeedsSnapshot(brand);
        let liveItems: FeedItem[] = [];
        try {
          const resp = await fetch('/api/feed/latest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ brand, existingUrls }),
          });
          if (resp.ok && isJsonResponse(resp)) {
            const data = (await resp.json()) as {
              items?: FeedItem[];
              error?: string;
              sourcesChecked?: number;
            };
            liveItems = data.items || [];
            if (liveItems.length === 0 && data.sourcesChecked === 0) {
              liveItems = await fetchLatestFeedsClientFallback(brand);
            }
          } else {
            liveItems = await fetchLatestFeedsClientFallback(brand);
          }
        } catch {
          liveItems = await fetchLatestFeedsClientFallback(brand);
        }

        const incomingItems = [...sharedSnap.items, ...liveItems];
        const seenIncoming = new Set<string>();
        const newItems = incomingItems.filter((it) => {
          const normTitle = it.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          if (seenIncoming.has(normTitle) || seenIncoming.has(it.sourceUrl)) return false;
          seenIncoming.add(normTitle);
          seenIncoming.add(it.sourceUrl);
          return !existingUrlSet.has(it.sourceUrl) && !existingTitleKeys.has(normTitle);
        });
        if (newItems.length > 0) {
          setFeedItems((prev) => mergeFeedItems(prev, newItems));
          setNewArrivals((prev) => {
            const seen = new Set(prev.map((i) => i.sourceUrl));
            return [...newItems.filter((i) => !seen.has(i.sourceUrl)), ...prev];
          });
          setUpdatesModalOpen(true);
        }

        let newCatalogs = 0;
        if (brand === 'lowara') {
          newCatalogs = await syncLowaraCatalogs(true);
        }

        if (newItems.length > 0 || newCatalogs > 0) {
          const parts: string[] = [];
          if (newItems.length > 0) parts.push(`${newItems.length} تحديثات جديدة`);
          if (newCatalogs > 0) parts.push(`${newCatalogs} كتالوجات لوارا مؤرشفة`);
          setNotice(`تم تنظيف الكاش وإضافة ${parts.join(' و ')}.`);
        } else {
          setNotice('تم تنظيف الكاش القديم؛ التطبيق والبيانات محدّثان بالكامل.');
        }
      } catch (err) {
        setNotice(err instanceof Error ? err.message : 'تعذر جلب التحديثات حالياً.');
      } finally {
        setRefreshingBrand(null);
      }
    },
    [syncLowaraCatalogs]
  );

  const handleGlobalRefresh = useCallback(async () => {
    if (!navigator.onLine) {
      setNotice('لا يوجد اتصال بالإنترنت؛ يتم عرض البيانات المحفوظة على جهازك.');
      return;
    }
    if (globalRefreshing) return;
    setGlobalRefreshing(true);
    setNotice('');
    try {
      const willReload = await purgeAndCheckAppUpdateForRefresh();
      if (willReload) return;
      await checkAllLatestSilently();
      await syncLowaraCatalogs(true);
      setNotice('تم تنظيف الكاش القديم وفحص تحديثات التطبيق والمصنعين.');
    } finally {
      setGlobalRefreshing(false);
    }
  }, [checkAllLatestSilently, globalRefreshing, syncLowaraCatalogs]);

  const handleUpdateItem = useCallback((id: string, patch: Partial<FeedItem>) => {
    setFeedItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const handleUpdateLowaraCatalog = useCallback((id: string, patch: Partial<LowaraCatalogItem>) => {
    setLowaraCatalogs((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat))
    );
  }, []);

  const handleUpdateWegCatalog = useCallback((id: string, patch: Partial<LowaraCatalogItem>) => {
    setWegCatalogs((prev) => prev.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat)));
  }, []);

  const stats = useMemo(() => {
    const lowara = feedItems.filter((i) => i.brand === 'lowara');
    const weg = feedItems.filter((i) => i.brand === 'weg');
    return {
      lowara: {
        catalogs: lowaraCatalogs.length,
        products: lowara.filter((i) => i.kind === 'product').length,
        exhibitions: lowara.filter((i) => i.kind === 'exhibition').length,
        news: lowara.filter((i) => i.kind === 'news').length,
        caseStudies: lowara.filter((i) => i.kind === 'case_study').length,
      },
      weg: {
        catalogs: wegCatalogs.length,
        products: weg.filter((i) => i.kind === 'product').length,
        exhibitions: weg.filter((i) => i.kind === 'exhibition').length,
        news: weg.filter((i) => i.kind === 'news').length,
        caseStudies: weg.filter((i) => i.kind === 'case_study').length,
      },
    };
  }, [feedItems, lowaraCatalogs.length, wegCatalogs.length]);

  const handleEnter = () => {
    try {
      sessionStorage.setItem(STORAGE_KEYS.entered, '1');
    } catch {
      // Ignore storage errors
    }
    setHasEntered(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitToEntry = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.entered);
    } catch {
      // Ignore storage errors
    }
    setActiveSelection(null);
    setNotice('');
    setHasEntered(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBrand = (brand: BrandId, tab: BrandTabKey = 'all') => {
    setNotice('');
    setActiveSelection({ brand, tab });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const markGuideSeen = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.guideSeen, '1');
    } catch {
      // ignore storage errors
    }
    setGuideOpen(false);
  }, []);

  // Show the animated app guide automatically once on first entry
  useEffect(() => {
    if (!hasEntered) return;
    try {
      if (localStorage.getItem(STORAGE_KEYS.guideSeen) !== '1') {
        const timer = window.setTimeout(() => setGuideOpen(true), 350);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, [hasEntered]);

  if (!hasEntered) {
    return (
      <>
        <EntryLoginScreen
          onEnter={handleEnter}
          onOpenGuide={() => setGuideOpen(true)}
          lowaraImage={LOWARA_HERO_IMG}
          wegImage={WEG_VFD_IMG}
        />
        <AppGuideModal
          open={guideOpen}
          onClose={markGuideSeen}
          onStart={() => {
            markGuideSeen();
            handleEnter();
          }}
          lowaraImage={LOWARA_HERO_IMG}
          wegImage={WEG_VFD_IMG}
        />
        <PWAInstallOverlays suppressBanner={guideOpen} />
      </>
    );
  }

  const installBannerVisible =
    !guideOpen &&
    !updatesModalOpen &&
    !pwa.isStandalone &&
    !pwa.isInstalled &&
    !pwa.bannerDismissed &&
    !pwa.showSuccessModal &&
    !pwa.showIOSGuide &&
    (pwa.isInstallable || pwa.isIOS);

  return (
    <div className="min-h-dvh-safe overflow-x-clip bg-[#EDF1F5] text-[#0B2545] flex flex-col">
      {/* Compact Sticky Executive Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 pt-safe">
        <div className="mx-auto max-w-5xl px-3.5 sm:px-5 min-h-[62px] py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setNotice('');
              setActiveSelection(null);
            }}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-right"
          >
            <img
              src="/icon.svg"
              alt="أمين محمد اليماني وأخيه"
              className="w-9 h-9 rounded-xl shrink-0 border border-slate-200 bg-white"
            />
            <div className="min-w-0">
              <h1 className="text-[15px] sm:text-[17px] font-bold text-[#0B2545] leading-snug truncate">
                أمين محمد اليماني وأخيه
              </h1>
              <p className="text-xs sm:text-[13px] font-semibold text-slate-600 leading-snug mt-0.5 truncate">
                المدير العام - أمين اليماني
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {newArrivals.length > 0 && (
              <button
                type="button"
                onClick={() => setUpdatesModalOpen(true)}
                className="relative min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-[#0085AD] hover:bg-[#006B8C] text-white cursor-pointer"
                aria-label={`عرض ${newArrivals.length} تحديثات جديدة`}
                title="تحديثات جديدة"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center px-1 tabular-nums">
                  {newArrivals.length > 99 ? '99+' : newArrivals.length}
                </span>
              </button>
            )}
            <PWAInstallPrompt />
            {!activeSelection && (
              <button
                type="button"
                onClick={() => void handleGlobalRefresh()}
                disabled={globalRefreshing}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#0085AD] hover:bg-slate-50 cursor-pointer disabled:opacity-60"
                aria-label="تحديث التطبيق والبيانات وتنظيف الكاش"
                title="تحديث التطبيق والبيانات"
              >
                <RefreshCw className={`w-4 h-4 ${globalRefreshing ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#0085AD] hover:bg-slate-50 cursor-pointer"
              aria-label="دليل التطبيق"
              title="دليل التطبيق"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleExitToEntry}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#0B2545] hover:bg-slate-50 cursor-pointer"
              aria-label="العودة لشاشة الدخول"
              title="شاشة الدخول"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs font-medium text-amber-900 flex items-center justify-center gap-1.5">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>أنت غير متصل — يتم عرض الأخبار والكتالوجات المحفوظة محلياً</span>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 mx-auto w-full max-w-5xl px-3 sm:px-5 py-4 sm:py-6 ${
          installBannerVisible ? 'pb-28' : 'pb-safe'
        }`}
      >
        {activeSelection === null ? (
          <div className="space-y-4 sm:space-y-5">
            {/* Compact agency title strip */}
            <div className="text-center space-y-1 px-1">
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                الموزع الرسمي والوحيد في الجمهورية اليمنية لمضخات لوارا ومنتجات مصنع ويج
              </p>
            </div>

            {notice && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs font-medium text-[#0B2545] text-center">
                {notice}
              </div>
            )}

            {/* TWO SIDE-BY-SIDE LUXURY BENTO FACTORY CARDS */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-5 items-stretch">
              {/* ====== BENTO CARD 1: LOWARA (Vivid Official Xylem/Lowara Cerulean Blue #0085AD) ====== */}
              <div className="rounded-3xl overflow-hidden flex flex-col bg-[#0085AD] border-2 border-[#006B8C] shadow-[0_12px_30px_rgba(0,107,140,0.28)]">
                {/* Crisp unwashed natural pump photo */}
                <button
                  type="button"
                  onClick={() => handleOpenBrand('lowara', 'all')}
                  className="group relative h-32 sm:h-44 w-full overflow-hidden text-right cursor-pointer shrink-0 bg-white"
                >
                  <img
                    src={LOWARA_HERO_IMG}
                    alt="مضخات لوارا"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#005B78] via-[#0085AD]/75 to-transparent" />
                  <div className="absolute bottom-2.5 right-3 left-3 text-white">
                    <div className="text-lg sm:text-2xl font-bold leading-tight">لوارا</div>
                    <div
                      className="text-[10px] sm:text-xs font-semibold text-[#E2F8FF] mt-0.5 truncate"
                      dir="ltr"
                    >
                      Lowara · Xylem · 50 Hz
                    </div>
                  </div>
                </button>

                {/* Inner Bento sub-tiles */}
                <div className="p-2.5 sm:p-4 flex-1 flex flex-col gap-2 sm:gap-2.5 bg-[#0085AD]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenBrand('lowara', 'catalogs')}
                      className="min-h-[44px] rounded-2xl bg-[#006989] hover:bg-[#005A76] border border-white/20 px-2.5 py-2 flex items-center justify-between gap-1.5 text-white transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <BookOpen className="w-3.5 h-3.5 text-[#9EEBFF] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-semibold truncate">
                          الكتالوجات
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums shrink-0">
                        {stats.lowara.catalogs}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('lowara', 'product')}
                      className="min-h-[44px] rounded-2xl bg-[#006989] hover:bg-[#005A76] border border-white/20 px-2.5 py-2 flex items-center justify-between gap-1.5 text-white transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Package className="w-3.5 h-3.5 text-[#9EEBFF] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-semibold truncate">
                          المنتجات
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums shrink-0">
                        {stats.lowara.products}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('lowara', 'exhibition')}
                      className="min-h-[44px] rounded-2xl bg-[#006989] hover:bg-[#005A76] border border-white/20 px-2.5 py-2 flex items-center justify-between gap-1.5 text-white transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Presentation className="w-3.5 h-3.5 text-[#9EEBFF] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-semibold truncate">
                          المعارض
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums shrink-0">
                        {stats.lowara.exhibitions}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('lowara', 'news')}
                      className="min-h-[44px] rounded-2xl bg-[#006989] hover:bg-[#005A76] border border-white/20 px-2.5 py-2 flex items-center justify-between gap-1.5 text-white transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Newspaper className="w-3.5 h-3.5 text-[#9EEBFF] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-semibold truncate">
                          الأخبار
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums shrink-0">
                        {stats.lowara.news}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('lowara', 'case_study')}
                      className="sm:col-span-2 min-h-[44px] rounded-2xl bg-[#006989] hover:bg-[#005A76] border border-white/20 px-2.5 py-2 flex items-center justify-between gap-1.5 text-white transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Briefcase className="w-3.5 h-3.5 text-[#9EEBFF] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-semibold truncate">
                          الحالات والنشرات
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-white tabular-nums shrink-0">
                        {stats.lowara.caseStudies}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenBrand('lowara', 'all')}
                    className="mt-auto min-h-[44px] w-full rounded-2xl bg-white text-[#005B78] hover:bg-[#ECFAFE] px-3 py-2 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer shadow-sm"
                  >
                    <span className="truncate">دخول مصنع لوارا</span>
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* ====== BENTO CARD 2: WEG (Authentic CFW500 Graphite #262B31 + Ivory Trim #E6E8EB + WEG Blue #0064A6) ====== */}
              <div className="rounded-3xl overflow-hidden flex flex-col bg-[#262B31] border-2 border-[#191D22] shadow-[0_12px_30px_rgba(25,29,34,0.34)]">
                {/* Crisp unwashed natural CFW500 photo */}
                <button
                  type="button"
                  onClick={() => handleOpenBrand('weg', 'all')}
                  className="group relative h-32 sm:h-44 w-full overflow-hidden text-right cursor-pointer shrink-0 bg-[#E6E8EB]"
                >
                  <img
                    src={WEG_VFD_IMG}
                    alt="منتجات ويج CFW500"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#191D22] via-[#262B31]/80 to-transparent" />
                  <div className="absolute bottom-2.5 right-3 left-3 text-white">
                    <div className="text-lg sm:text-2xl font-bold leading-tight">ويج</div>
                    <div
                      className="text-[10px] sm:text-xs font-semibold text-[#E6E8EB] mt-0.5 truncate"
                      dir="ltr"
                    >
                      WEG · CFW500 · 50 Hz
                    </div>
                  </div>
                </button>

                {/* Inner Bento sub-tiles mirroring CFW500 industrial graphite + ivory */}
                <div className="p-2.5 sm:p-4 flex-1 flex flex-col gap-2 sm:gap-2.5 bg-[#262B31]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenBrand('weg', 'catalogs')}
                      className="min-h-[44px] rounded-2xl bg-[#E6E8EB] hover:bg-white border border-[#C9CFD6] px-2.5 py-2 flex items-center justify-between gap-1.5 text-[#191D22] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <BookOpen className="w-3.5 h-3.5 text-[#0064A6] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-bold truncate">
                          الكتالوجات
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#0064A6] tabular-nums shrink-0">
                        {stats.weg.catalogs}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('weg', 'product')}
                      className="min-h-[44px] rounded-2xl bg-[#E6E8EB] hover:bg-white border border-[#C9CFD6] px-2.5 py-2 flex items-center justify-between gap-1.5 text-[#191D22] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Package className="w-3.5 h-3.5 text-[#0064A6] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-bold truncate">
                          المنتجات
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#0064A6] tabular-nums shrink-0">
                        {stats.weg.products}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('weg', 'exhibition')}
                      className="min-h-[44px] rounded-2xl bg-[#E6E8EB] hover:bg-white border border-[#C9CFD6] px-2.5 py-2 flex items-center justify-between gap-1.5 text-[#191D22] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Presentation className="w-3.5 h-3.5 text-[#0064A6] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-bold truncate">
                          المعارض
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#0064A6] tabular-nums shrink-0">
                        {stats.weg.exhibitions}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('weg', 'news')}
                      className="min-h-[44px] rounded-2xl bg-[#E6E8EB] hover:bg-white border border-[#C9CFD6] px-2.5 py-2 flex items-center justify-between gap-1.5 text-[#191D22] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Newspaper className="w-3.5 h-3.5 text-[#0064A6] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-bold truncate">
                          الأخبار
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#0064A6] tabular-nums shrink-0">
                        {stats.weg.news}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBrand('weg', 'case_study')}
                      className="sm:col-span-2 min-h-[44px] rounded-2xl bg-[#E6E8EB] hover:bg-white border border-[#C9CFD6] px-2.5 py-2 flex items-center justify-between gap-1.5 text-[#191D22] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Briefcase className="w-3.5 h-3.5 text-[#0064A6] shrink-0" />
                        <span className="text-[11px] sm:text-xs font-bold truncate">
                          الحالات والنشرات
                        </span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#0064A6] tabular-nums shrink-0">
                        {stats.weg.caseStudies}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenBrand('weg', 'all')}
                    className="mt-auto min-h-[44px] w-full rounded-2xl bg-[#0064A6] hover:bg-[#00538A] text-white px-3 py-2 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer shadow-sm"
                  >
                    <span className="truncate">دخول مصنع ويج</span>
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-slate-500 leading-relaxed px-2">
              اضغط على أي مصنع أو أي تبويب داخل الكرت للانتقال مباشرة إلى الكتالوجات والمنتجات الجديدة والمعارض والأخبار ودليل الشركة.
            </p>
          </div>
        ) : (
          <BrandView
            brand={activeSelection.brand}
            initialTab={activeSelection.tab}
            initialItemId={activeSelection.itemId}
            heroImage={activeSelection.brand === 'lowara' ? LOWARA_HERO_IMG : WEG_HERO_IMG}
            items={feedItems}
            catalogs={activeSelection.brand === 'lowara' ? lowaraCatalogs : wegCatalogs}
            lastCatalogSync={lastCatalogSync}
            refreshing={refreshingBrand === activeSelection.brand}
            syncingCatalogs={syncingCatalogs}
            notice={notice}
            onBack={() => {
              setNotice('');
              setActiveSelection(null);
            }}
            onRefresh={() => void handleRefreshBrand(activeSelection.brand)}
            onRefreshCatalogs={() => void syncLowaraCatalogs(false)}
            onUpdateItem={handleUpdateItem}
            onUpdateCatalog={
              activeSelection.brand === 'lowara'
                ? handleUpdateLowaraCatalog
                : handleUpdateWegCatalog
            }
          />
        )}
      </main>

      <NewUpdatesModal
        items={newArrivals}
        open={updatesModalOpen}
        onClose={() => setUpdatesModalOpen(false)}
        onOpenItem={(item) => {
          setUpdatesModalOpen(false);
          setNewArrivals((prev) => prev.filter((i) => i.id !== item.id));
          setNotice('');
          setActiveSelection({ brand: item.brand, tab: item.kind, itemId: item.id });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onDismissAll={() => {
          setUpdatesModalOpen(false);
          setNewArrivals([]);
        }}
      />

      <AppGuideModal
        open={guideOpen}
        onClose={markGuideSeen}
        onStart={markGuideSeen}
        lowaraImage={LOWARA_HERO_IMG}
        wegImage={WEG_VFD_IMG}
      />

      <PWAInstallOverlays suppressBanner={guideOpen || updatesModalOpen} />

      {updateBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-3 inset-x-3 z-[80] mx-auto max-w-md rounded-2xl bg-[#0B2545] text-white border border-sky-400/40 shadow-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold"
        >
          <RefreshCw className="w-4 h-4 text-[#7FE4FF] animate-spin shrink-0" />
          <span className="leading-snug">{updateBanner}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
