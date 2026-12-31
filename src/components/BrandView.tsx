import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  LayoutGrid,
  Newspaper,
  Package,
  Presentation,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  KIND_LABELS,
  type BrandId,
  type BrandTabKey,
  type FeedItem,
  type LowaraCatalogItem,
} from '../types/feed';
import { COMPANY_PORTFOLIOS } from '../data/catalogData';
import { ItemDetailStage, type ShowcaseEntry } from './ItemDetailStage';
import { VoicePlayerButton } from './VoicePlayerButton';

type ViewMode = 'deck' | 'index';
type CatalogFilterKey = 'all' | 'submersible_pumps' | 'submersible_motors' | 'surface_pumps';

interface BrandViewProps {
  brand: BrandId;
  initialTab?: BrandTabKey;
  initialItemId?: string | null;
  heroImage: string;
  items: FeedItem[];
  catalogs: LowaraCatalogItem[];
  lastCatalogSync: string | null;
  refreshing: boolean;
  syncingCatalogs: boolean;
  notice: string;
  onBack: () => void;
  onRefresh: () => void;
  onRefreshCatalogs: () => void;
  onUpdateItem: (id: string, patch: Partial<FeedItem>) => void;
  onUpdateCatalog: (id: string, patch: Partial<LowaraCatalogItem>) => void;
}

interface BrandThemeMeta {
  nameAr: string;
  nameEn: string;
  primaryColor: string;
  headerBg: string;
  headerAccentText: string;
  headerBorder: string;
  activeTabBg: string;
  activeTabCount: string;
  activeTileRing: string;
  refreshLabel: string;
  tabDescriptions: Record<BrandTabKey, string>;
}

const BRAND_META: Record<BrandId, BrandThemeMeta> = {
  lowara: {
    nameAr: 'لوارا',
    nameEn: 'Lowara · Xylem · 50 Hz',
    primaryColor: '#0085AD',
    headerBg: 'linear-gradient(120deg, #005B78 0%, #0085AD 100%)',
    headerAccentText: '#D8F5FF',
    headerBorder: 'border-[#0085AD]',
    activeTabBg: 'bg-[#0085AD] text-white',
    activeTabCount: 'text-[#D8F5FF]',
    activeTileRing: 'border-[#0085AD] bg-[#ECFAFE] shadow-sm',
    refreshLabel: 'تحديث',
    tabDescriptions: {
      all: 'جميع جديد لوارا 2026–2027+ (نظام 50 سيكل / IEC): منتجات، معارض، وأخبار.',
      catalogs: 'الكتالوج والمانول والفني بالإنجليزية (50 Hz / IEC): الغاطسة 4–12 هنش، المحركات الغاطسة، والسطحية.',
      overview: 'دليل واضح وشامل لشركة Xylem وبرانداتها ومنتجات لوارا بنظام 50 هرتز.',
      product: 'أحدث موديلات وسلاسل مضخات لوارا الغاطسة والسطحية وأنظمة التحكم 50 Hz.',
      exhibition: 'مشاركات لوارا في المعارض وما قدّمته أو عرضته فيها.',
      news: 'أحدث إعلانات وأخبار مصنع لوارا وXylem بتفاصيل كاملة.',
      case_study: 'دراسات الحالات الميدانية والنشرات الفنية الرسمية لمشاريع Lowara العالمية.',
    },
  },
  weg: {
    nameAr: 'ويج',
    nameEn: 'WEG · CFW500 · 50 Hz',
    primaryColor: '#0064A6',
    headerBg: 'linear-gradient(120deg, #191D22 0%, #262B31 62%, #0064A6 100%)',
    headerAccentText: '#E6E8EB',
    headerBorder: 'border-[#262B31]',
    activeTabBg: 'bg-[#262B31] text-white',
    activeTabCount: 'text-[#93C5FD]',
    activeTileRing: 'border-[#0064A6] bg-[#EFF6FC] shadow-sm',
    refreshLabel: 'تحديث',
    tabDescriptions: {
      all: 'جميع جديد ويج 2026–2027+ (نظام 50 سيكل / IEC): منتجات، معارض، أخبار، ودراسات حالات.',
      catalogs: 'كتالوجات ومانولات PDF رسمية مباشرة بالإنجليزية (50 Hz / IEC) من خادم WEG السريع.',
      overview: 'ملخص شامل لأقسام ومنتجات مصنع WEG العالمية مع تركيز على CFW500 وW22 وSSW900.',
      product: 'أحدث المحركات الكهربائية ومغيرات السرعة ومعايير الكفاءة IE5 (50 Hz).',
      exhibition: 'مشاركات ويج في المعارض الدولية وما عرضته فيها.',
      news: 'أخبار مصنع ويج الرسمية، الجوائز، والتحديثات الصناعية.',
      case_study: 'دراسات الحالات الميدانية والنشرات الفنية الرسمية لمشاريع WEG العالمية.',
    },
  },
};

function formatShortSync(iso: string | null): string {
  if (!iso) return 'تلقائي';
  try {
    return new Intl.DateTimeFormat('ar-YE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(5, 16).replace('T', ' ');
  }
}

export const BrandView: React.FC<BrandViewProps> = ({
  brand,
  initialTab = 'all',
  initialItemId = null,
  heroImage,
  items,
  catalogs,
  lastCatalogSync,
  refreshing,
  syncingCatalogs,
  notice,
  onBack,
  onRefresh,
  onRefreshCatalogs,
  onUpdateItem,
  onUpdateCatalog,
}) => {
  const [activeTab, setActiveTab] = useState<BrandTabKey>(initialTab);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilterKey>('all');
  const [yearFilter, setYearFilter] = useState<number | 'all'>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('deck');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const meta = BRAND_META[brand];
  const portfolio = COMPANY_PORTFOLIOS[brand];

  useEffect(() => {
    setActiveTab(initialTab);
    setCatalogFilter('all');
    setYearFilter('all');
    setSelectedIndex(0);
    setSheetOpen(false);
  }, [brand, initialTab]);

  const brandItems = useMemo(
    () =>
      items
        .filter((item) => item.brand === brand)
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()),
    [items, brand]
  );

  const availableYears = useMemo(() => {
    const yrs = [...new Set(brandItems.map((i) => i.year).filter((y) => y >= 2026))];
    return yrs.sort((a, b) => b - a);
  }, [brandItems]);

  const yearFilteredItems = useMemo(() => {
    if (yearFilter === 'all') return brandItems;
    return brandItems.filter((i) => i.year === yearFilter);
  }, [brandItems, yearFilter]);

  const filteredCatalogs = useMemo(() => {
    if (brand !== 'lowara' || catalogFilter === 'all') return catalogs;
    return catalogs.filter((c) => c.category === catalogFilter);
  }, [brand, catalogs, catalogFilter]);

  const catalogCategoryCounts = useMemo(
    () => ({
      all: catalogs.length,
      submersible_pumps: catalogs.filter((c) => c.category === 'submersible_pumps').length,
      submersible_motors: catalogs.filter((c) => c.category === 'submersible_motors').length,
      surface_pumps: catalogs.filter((c) => c.category === 'surface_pumps').length,
    }),
    [catalogs]
  );

  const counts = useMemo(
    () => ({
      all: yearFilteredItems.length,
      catalogs: catalogs.length,
      product: yearFilteredItems.filter((i) => i.kind === 'product').length,
      exhibition: yearFilteredItems.filter((i) => i.kind === 'exhibition').length,
      news: yearFilteredItems.filter((i) => i.kind === 'news').length,
      case_study: yearFilteredItems.filter((i) => i.kind === 'case_study').length,
    }),
    [yearFilteredItems, catalogs.length]
  );

  const entries: ShowcaseEntry[] = useMemo(() => {
    if (activeTab === 'catalogs') {
      return filteredCatalogs.map((data) => ({ entryType: 'catalog', data }));
    }
    const list =
      activeTab === 'all'
        ? yearFilteredItems
        : yearFilteredItems.filter((item) => item.kind === activeTab);
    return list.map((data) => ({ entryType: 'feed', data }));
  }, [activeTab, yearFilteredItems, filteredCatalogs]);

  useEffect(() => {
    if (!initialItemId) return;
    const foundIdx = entries.findIndex((e) => e.data.id === initialItemId);
    if (foundIdx >= 0) {
      setSelectedIndex(foundIdx);
      setViewMode('deck');
    }
  }, [initialItemId, entries]);

  const safeIndex = entries.length > 0 ? Math.min(selectedIndex, entries.length - 1) : 0;
  const activeEntry = entries[safeIndex] ?? null;

  const handleSelectTab = (tab: BrandTabKey) => {
    setActiveTab(tab);
    setSelectedIndex(0);
    setSheetOpen(false);
  };

  const handlePrev = () => {
    if (entries.length <= 1) return;
    setSelectedIndex((prev) => (prev - 1 + entries.length) % entries.length);
  };

  const handleNext = () => {
    if (entries.length <= 1) return;
    setSelectedIndex((prev) => (prev + 1) % entries.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (activeTab === 'overview' || entries.length <= 1) return;
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev + 1) % entries.length);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev - 1 + entries.length) % entries.length);
      } else if (e.key === 'Escape' && sheetOpen) {
        setSheetOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, entries.length, sheetOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null || entries.length <= 1) {
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    // Only treat as horizontal card flip when horizontal gesture clearly dominates vertical scroll
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx > 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  const tabs: Array<{ key: BrandTabKey; label: string; count?: number }> = [
    { key: 'all', label: 'الكل', count: counts.all },
    { key: 'catalogs', label: 'الكتالوجات', count: counts.catalogs },
    { key: 'product', label: 'المنتجات', count: counts.product },
    { key: 'exhibition', label: 'المعارض', count: counts.exhibition },
    { key: 'news', label: 'الأخبار', count: counts.news },
    { key: 'case_study', label: 'الحالات والنشرات', count: counts.case_study },
    { key: 'overview', label: brand === 'lowara' ? 'زايلم وعلاماتها التجارية' : 'عن مصنع ويج' },
  ];

  const getEntryIcon = (entry: ShowcaseEntry) => {
    if (entry.entryType === 'catalog') return BookOpen;
    if (entry.data.kind === 'case_study') return Briefcase;
    if (entry.data.kind === 'product') return Package;
    if (entry.data.kind === 'exhibition') return Presentation;
    return Newspaper;
  };

  const portfolioSpeechText = [
    portfolio.headline,
    portfolio.intro,
    portfolio.focusTitle,
    portfolio.focusText,
    ...portfolio.groups.map(
      (g) => `${g.title}. ${g.items.map((i) => `${i.name}: ${i.detail}`).join('. ')}`
    ),
  ].join('. ');

  return (
    <section className="space-y-3">
      {/* Slim Executive Brand Strip */}
      <div
        className={`rounded-2xl overflow-hidden border shadow-[0_4px_16px_rgba(7,25,41,0.12)] ${meta.headerBorder}`}
        style={{ background: meta.headerBg }}
      >
        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[38px] min-w-[38px] rounded-xl bg-white/95 text-[#0B2545] hover:bg-white inline-flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="العودة للمصنعين"
            >
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/20 shrink-0 hidden sm:block">
              <img
                src={heroImage}
                alt={meta.nameAr}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-xl font-bold leading-tight shrink-0">{meta.nameAr}</h2>
                <span
                  className="text-[11px] font-semibold truncate hidden sm:inline"
                  style={{ color: meta.headerAccentText }}
                  dir="ltr"
                >
                  {meta.nameEn}
                </span>
              </div>
              <p
                className="text-[11px] sm:text-xs font-medium leading-snug mt-0.5"
                style={{ color: meta.headerAccentText }}
              >
                <span className="sm:hidden" dir="ltr">
                  {meta.nameEn}
                </span>
                <span className="hidden sm:inline">{meta.tabDescriptions[activeTab]}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeTab === 'catalogs' && brand === 'lowara' && (
              <button
                type="button"
                onClick={onRefreshCatalogs}
                disabled={syncingCatalogs}
                className="min-h-[38px] hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-3 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                title={`آخر فحص: ${formatShortSync(lastCatalogSync)}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingCatalogs ? 'animate-spin' : ''}`} />
                <span>فحص الكتالوجات</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white text-[#0B2545] hover:bg-slate-100 px-3 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'تحديث...' : meta.refreshLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs font-medium text-[#0B2545]">
          {notice}
        </div>
      )}

      {/* Symmetrical Equal-Width Tabs Grid — zero ragged rows at every viewport */}
      <div className="space-y-2">
        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
          role="tablist"
          aria-label={`أقسام ${meta.nameAr}`}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            const isOverview = tab.key === 'overview';
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(tab.key)}
                className={`min-h-[44px] w-full inline-flex items-center rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                  isOverview
                    ? 'col-span-2 lg:col-span-1 justify-center'
                    : 'justify-between gap-1.5'
                } ${
                  active
                    ? meta.activeTabBg
                    : 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="leading-tight text-right">{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      active ? meta.activeTabCount : 'text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Balanced Mobile View Switcher (Equal halves) */}
        {activeTab !== 'overview' && (
          <div className="lg:hidden grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setViewMode('deck')}
              className={`min-h-[40px] rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'deck'
                  ? 'bg-[#0B2545] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>عرض الشرائح</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              className={`min-h-[40px] rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'index'
                  ? 'bg-[#0B2545] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>عرض الفهرس</span>
            </button>
          </div>
        )}
      </div>

      {/* Automatic Year Filter (Equal-width columns once 2027+ items arrive alongside 2026) */}
      {activeTab !== 'catalogs' && activeTab !== 'overview' && availableYears.length > 1 && (
        <div className="grid grid-flow-col auto-cols-fr gap-2">
          <button
            type="button"
            onClick={() => {
              setYearFilter('all');
              setSelectedIndex(0);
            }}
            className={`min-h-[40px] rounded-xl px-3 text-xs font-bold whitespace-nowrap cursor-pointer ${
              yearFilter === 'all'
                ? 'bg-[#0B2545] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            كل السنوات ({brandItems.length})
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => {
                setYearFilter(yr);
                setSelectedIndex(0);
              }}
              className={`min-h-[40px] rounded-xl px-3 text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${
                yearFilter === yr
                  ? 'bg-[#0B2545] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      )}

      {/* Symmetrical Equal-Width Sub-filter inside Lowara Catalogs (2x2 mobile / 1x4 tablet & desktop) */}
      {brand === 'lowara' && activeTab === 'catalogs' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { key: 'all', label: 'كل الكتالوجات', count: catalogCategoryCounts.all },
              {
                key: 'submersible_pumps',
                label: 'الغاطسة (4–12 هنش)',
                count: catalogCategoryCounts.submersible_pumps,
              },
              {
                key: 'submersible_motors',
                label: 'المحركات الغاطسة',
                count: catalogCategoryCounts.submersible_motors,
              },
              {
                key: 'surface_pumps',
                label: 'السطحية و hydrovar X',
                count: catalogCategoryCounts.surface_pumps,
              },
            ] as Array<{ key: CatalogFilterKey; label: string; count: number }>
          ).map((f) => {
            const active = catalogFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setCatalogFilter(f.key);
                  setSelectedIndex(0);
                }}
                className={`min-h-[42px] w-full inline-flex items-center justify-between gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#005B78] text-white'
                    : 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="leading-tight text-right">{f.label}</span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    active ? 'text-[#9EEBFF]' : 'text-slate-500'
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ========= COMPANY & BRAND PORTFOLIO OVERVIEW TAB ========= */}
      {activeTab === 'overview' ? (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-[0_4px_16px_rgba(11,37,69,0.05)] space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-[220px]">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 shrink-0" style={{ color: meta.primaryColor }} />
                  <h3 className="text-base sm:text-lg font-bold text-[#0B2545]">
                    {portfolio.headline}
                  </h3>
                </div>
                <p className="text-sm text-slate-700 leading-[1.85]">{portfolio.intro}</p>
              </div>
              <VoicePlayerButton
                id={`speak-overview-${brand}`}
                text={portfolioSpeechText}
                label="استماع للملخص"
              />
            </div>

            <div
              className="rounded-2xl p-4 text-white space-y-1"
              style={{ background: meta.headerBg }}
            >
              <div className="text-xs font-bold" style={{ color: meta.headerAccentText }}>
                {portfolio.focusTitle}
              </div>
              <p className="text-sm leading-[1.8] text-white/95">{portfolio.focusText}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {portfolio.groups.map((group) => (
              <div
                key={group.title}
                className="rounded-3xl bg-white border border-slate-200 p-4 flex flex-col gap-3 shadow-[0_2px_8px_rgba(11,37,69,0.04)]"
              >
                <div className="space-y-1 border-b border-slate-100 pb-2.5">
                  <h4
                    className="text-sm font-bold"
                    style={{ color: meta.primaryColor }}
                  >
                    {group.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{group.summary}</p>
                </div>

                <ul className="space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item.name} className="space-y-0.5">
                      <div className="text-xs font-bold text-[#0B2545]">{item.name}</div>
                      <p className="text-xs text-slate-600 leading-[1.7]">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
          لا توجد عناصر في هذا القسم حالياً. اضغط زر التحديث لجلب أحدث المنشورات.
        </div>
      ) : (
        <>
          {/* ========== DESKTOP (lg+): Executive Master-Detail Split Stage ========== */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 items-stretch lg:h-[calc(100dvh-230px)] lg:min-h-[540px]">
            <aside className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-3 flex flex-col min-h-0 overflow-hidden shadow-[0_2px_10px_rgba(11,37,69,0.04)]">
              <div className="px-2 pb-2.5 border-b border-slate-100 flex items-center justify-between text-xs shrink-0">
                <span className="font-bold text-[#0B2545]">
                  فهرس {tabs.find((t) => t.key === activeTab)?.label}
                </span>
                <span className="text-slate-500 tabular-nums">
                  {activeTab === 'catalogs' && brand === 'lowara'
                    ? `فحص: ${formatShortSync(lastCatalogSync)}`
                    : `${entries.length} عنصر`}
                </span>
              </div>

              <div className="mt-2 space-y-1.5 overflow-y-auto flex-1 min-h-0 overscroll-contain pr-0.5">
                {entries.map((entry, idx) => {
                  const active = idx === safeIndex;
                  const Icon = getEntryIcon(entry);
                  const title =
                    entry.entryType === 'feed'
                      ? entry.data.titleAr || entry.data.titleEn
                      : entry.data.titleAr;
                  const sub =
                    entry.entryType === 'feed'
                      ? `${KIND_LABELS[entry.data.kind].label} · ${(entry.data.publishedAt || String(entry.data.year)).slice(0, 10)}`
                      : `${entry.data.series} · ${entry.data.formatLabel}`;

                  return (
                    <button
                      key={entry.data.id}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className={`w-full text-right rounded-2xl border p-3 transition-all flex items-start gap-2.5 cursor-pointer ${
                        active
                          ? meta.activeTileRing
                          : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: active ? meta.primaryColor : '#F1F5F9',
                          color: active ? '#FFFFFF' : meta.primaryColor,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#0B2545] leading-snug line-clamp-2">
                          {title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 tabular-nums truncate">
                          {sub}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="lg:col-span-7 flex flex-col min-h-0">
              {activeEntry && (
                <ItemDetailStage
                  entry={activeEntry}
                  brand={brand}
                  accentColor={meta.primaryColor}
                  index={safeIndex}
                  total={entries.length}
                  layoutMode="split"
                  onPrev={handlePrev}
                  onNext={handleNext}
                  onUpdateItem={onUpdateItem}
                  onUpdateCatalog={onUpdateCatalog}
                />
              )}
            </div>
          </div>

          {/* ========== MOBILE / TABLET (<lg): Interactive Deck Mode OR Compact Grid Mode ========== */}
          <div className="lg:hidden space-y-3">
            {viewMode === 'deck' && activeEntry ? (
              <>
                <div
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <ItemDetailStage
                    entry={activeEntry}
                    brand={brand}
                    accentColor={meta.primaryColor}
                    index={safeIndex}
                    total={entries.length}
                    layoutMode="page"
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onUpdateItem={onUpdateItem}
                    onUpdateCatalog={onUpdateCatalog}
                  />
                </div>

                {entries.length > 1 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-1 text-xs text-slate-600">
                      <span className="font-semibold">
                        اختر عنصراً أو مرّر أفقياً ({safeIndex + 1} من {entries.length})
                      </span>
                      <span className="text-slate-500" aria-hidden="true">
                        ← مرّر للمزيد
                      </span>
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto hint-scrollbar pb-2">
                      {entries.map((entry, idx) => {
                        const active = idx === safeIndex;
                        const label =
                          entry.entryType === 'feed'
                            ? entry.data.titleAr || entry.data.titleEn
                            : entry.data.series;
                        return (
                          <button
                            key={entry.data.id}
                            type="button"
                            onClick={() => setSelectedIndex(idx)}
                            className={`min-h-[42px] w-[172px] rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                              active
                                ? 'text-white shadow-sm'
                                : 'bg-white border border-slate-200 text-slate-800'
                            }`}
                            style={active ? { backgroundColor: meta.primaryColor } : undefined}
                          >
                            <span className="tabular-nums opacity-80">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {entries.map((entry, idx) => {
                  const Icon = getEntryIcon(entry);
                  const title =
                    entry.entryType === 'feed'
                      ? entry.data.titleAr || entry.data.titleEn
                      : entry.data.titleAr;
                  const metaLine =
                    entry.entryType === 'feed'
                      ? `${KIND_LABELS[entry.data.kind].label} · ${String(entry.data.year)}`
                      : entry.data.series;
                  return (
                    <button
                      key={entry.data.id}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx);
                        setSheetOpen(true);
                      }}
                      className="text-right rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-3 flex flex-col gap-2 min-h-[118px] shadow-[0_1px_3px_rgba(15,23,42,0.04)] active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor:
                              brand === 'lowara' ? 'rgba(0,133,173,0.12)' : 'rgba(38,43,49,0.10)',
                            color: meta.primaryColor,
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-[#0B2545] leading-snug line-clamp-2 flex-1">
                        {title}
                      </p>

                      <span className="text-[10px] font-medium text-slate-500 truncate">
                        {metaLine}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {sheetOpen && activeEntry && (
              <div
                className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs p-2 sm:p-4"
                onClick={() => setSheetOpen(false)}
              >
                <div
                  className="w-full max-w-xl flex flex-col min-h-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ItemDetailStage
                    entry={activeEntry}
                    brand={brand}
                    accentColor={meta.primaryColor}
                    index={safeIndex}
                    total={entries.length}
                    layoutMode="modal"
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onUpdateItem={onUpdateItem}
                    onUpdateCatalog={onUpdateCatalog}
                    onClose={() => setSheetOpen(false)}
                  />
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};
