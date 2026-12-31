export type BrandId = 'lowara' | 'weg';
export type FeedItemKind = 'product' | 'exhibition' | 'news' | 'case_study';
export type BrandTabKey = 'all' | 'catalogs' | 'overview' | FeedItemKind;

export interface FeedItem {
  id: string;
  brand: BrandId;
  kind: FeedItemKind;
  titleAr?: string;
  titleEn: string;
  excerptAr?: string;
  excerptEn: string;
  fullTextEn?: string;
  exhibitionLocation?: string;
  exhibitionShowcaseAr?: string;
  exhibitionShowcaseEn?: string;
  keySpecsAr?: string;
  yemenSummaryAr?: string;
  translatedAr?: string;
  sourceUrl: string;
  publishedAt: string;
  year: number;
  imageUrl?: string;
}

export interface LowaraCatalogItem {
  id: string;
  brand?: BrandId;
  category?: 'submersible_pumps' | 'submersible_motors' | 'surface_pumps' | 'drives_motors' | 'selection';
  titleAr: string;
  titleEn: string;
  series: string;
  descriptionAr: string;
  descriptionEn: string;
  url: string;
  backupUrl?: string;
  formatLabel: string;
  archivedAt: string;
  isAutoDiscovered?: boolean;
  yemenSummaryAr?: string;
  translatedAr?: string;
}

export interface PortfolioGroup {
  title: string;
  summary: string;
  items: Array<{ name: string; detail: string }>;
}

export interface CompanyPortfolioOverview {
  headline: string;
  intro: string;
  focusTitle: string;
  focusText: string;
  groups: PortfolioGroup[];
}

export const KIND_LABELS: Record<FeedItemKind, { label: string; textClass: string }> = {
  product: { label: 'منتج جديد', textClass: 'text-sky-800' },
  exhibition: { label: 'معرض', textClass: 'text-indigo-800' },
  news: { label: 'خبر وتحديث', textClass: 'text-emerald-800' },
  case_study: { label: 'دراسة حالة ونشرة', textClass: 'text-amber-800' },
};
