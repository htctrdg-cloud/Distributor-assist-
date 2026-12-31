import React from 'react';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Newspaper,
  Package,
  Presentation,
  X,
} from 'lucide-react';
import { KIND_LABELS, type FeedItem } from '../types/feed';

interface NewUpdatesModalProps {
  items: FeedItem[];
  open: boolean;
  onClose: () => void;
  onOpenItem: (item: FeedItem) => void;
  onDismissAll: () => void;
}

export const NewUpdatesModal: React.FC<NewUpdatesModalProps> = ({
  items,
  open,
  onClose,
  onOpenItem,
  onDismissAll,
}) => {
  if (!open || items.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-2.5 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-updates-title"
    >
      <div
        className="w-full max-w-lg max-h-[86dvh] min-h-0 rounded-3xl bg-white border border-slate-200 shadow-[0_24px_60px_rgba(7,25,41,0.32)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Header */}
        <div
          className="px-4 py-3.5 text-white flex items-center justify-between gap-3 shrink-0"
          style={{
            background: 'linear-gradient(120deg, #005B78 0%, #0085AD 52%, #191D22 100%)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 text-[#9EEBFF]" />
            </span>
            <div className="min-w-0">
              <h2 id="new-updates-title" className="text-sm sm:text-base font-bold leading-tight">
                تحديثات جديدة من المصنعين ({items.length})
              </h2>
              <p className="text-[11px] text-white/85 leading-snug mt-0.5">
                تم جلبها آلياً — أخبار، معارض، ومنتجات جديدة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="إغلاق نافذة التحديثات"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Updates List */}
        <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1 min-h-0 overscroll-contain">
          {items.map((item) => {
            const isLowara = item.brand === 'lowara';
            const brandColor = isLowara ? '#0085AD' : '#0064A6';
            const Icon =
              item.kind === 'case_study'
                ? Briefcase
                : item.kind === 'product'
                  ? Package
                  : item.kind === 'exhibition'
                    ? Presentation
                    : Newspaper;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenItem(item)}
                className="w-full text-right rounded-2xl border border-slate-200 hover:border-slate-300 bg-slate-50/60 hover:bg-white p-3 transition-all flex items-start gap-3 cursor-pointer group"
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 text-white"
                  style={{ backgroundColor: isLowara ? '#0085AD' : '#262B31' }}
                >
                  <Icon className="w-4 h-4" />
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-bold" style={{ color: brandColor }}>
                      {isLowara ? 'لوارا' : 'ويج'}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className={KIND_LABELS[item.kind].textClass}>
                      {KIND_LABELS[item.kind].label}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500 tabular-nums">
                      {(item.publishedAt || String(item.year)).slice(0, 10)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-[#0B2545] leading-snug line-clamp-2">
                    {item.titleAr || item.titleEn}
                  </p>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {item.excerptAr || item.excerptEn}
                  </p>
                </div>

                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-[#0B2545] shrink-0 mt-1 transition-colors" />
              </button>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 leading-snug cursor-pointer"
          >
            الاطلاع لاحقاً
          </button>
          <button
            type="button"
            onClick={onDismissAll}
            className="min-h-[40px] flex-1 rounded-xl bg-[#005B78] hover:bg-[#004961] px-2 text-xs font-bold text-white leading-snug cursor-pointer"
          >
            تم الاطلاع
          </button>
        </div>
      </div>
    </div>
  );
};
