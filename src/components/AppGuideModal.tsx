import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  FileText,
  Languages,
  Newspaper,
  Package,
  Presentation,
  Smartphone,
  Volume2,
  X,
} from 'lucide-react';

interface AppGuideModalProps {
  open: boolean;
  onClose: () => void;
  onStart?: () => void;
  lowaraImage: string;
  wegImage: string;
}

interface GuideSlide {
  id: string;
  stepLabel: string;
  title: string;
  subtitle: string;
  points: string[];
  accentBg: string;
  accentColor: string;
  renderVisual: () => React.ReactNode;
}

export const AppGuideModal: React.FC<AppGuideModalProps> = ({
  open,
  onClose,
  onStart,
  lowaraImage,
  wegImage,
}) => {
  const [step, setStep] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  const total = 5;

  const handleNext = () => {
    if (step < total - 1) {
      setStep((s) => s + 1);
    } else if (onStart) {
      onStart();
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') {
        setStep((s) => (s < total - 1 ? s + 1 : s));
      } else if (e.key === 'ArrowRight') {
        setStep((s) => (s > 0 ? s - 1 : s));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const slides: GuideSlide[] = [
    {
      id: 'welcome',
      stepLabel: 'خطوة 1 من 5',
      title: 'مرحباً بك في مساعد الموزع',
      subtitle: 'بوابة واحدة تجمع لك كل جديد مصنعَي لوارا (Xylem) وويج (WEG) بتصميم سريع وسهل على الهاتف والحاسوب.',
      points: [
        'دخول مباشر وسريع من أي هاتف بدون قيود',
        'بطاقتان واضحتان: لوارا بالأزرق الرسمي وويج بلون CFW500 الصناعي',
        'تنقل أفقي باللمس أو فهرس منظم بدون تمرير طويل',
      ],
      accentBg: 'linear-gradient(135deg, #071929 0%, #005B78 55%, #0085AD 100%)',
      accentColor: '#0085AD',
      renderVisual: () => (
        <div className="relative h-40 sm:h-44 w-full flex items-center justify-center gap-3 px-3">
          <div className="guide-float w-[46%] max-w-[170px] rounded-2xl overflow-hidden border-2 border-[#7FE4FF]/70 bg-[#0085AD] shadow-[0_14px_30px_rgba(0,0,0,0.28)]">
            <div className="relative h-24 w-full bg-white">
              <img
                src={lowaraImage}
                alt="لوارا"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#005B78] to-transparent" />
              <span className="absolute bottom-1.5 right-2.5 text-xs font-bold text-white">لوارا</span>
            </div>
            <div className="px-2.5 py-1.5 text-[10px] font-semibold text-[#E2F8FF] text-center" dir="ltr">
              Lowara · 50 Hz
            </div>
          </div>

          <div className="guide-float-delayed w-[46%] max-w-[170px] rounded-2xl overflow-hidden border-2 border-white/30 bg-[#262B31] shadow-[0_14px_30px_rgba(0,0,0,0.34)]">
            <div className="relative h-24 w-full bg-[#262B31]">
              <img
                src={wegImage}
                alt="ويج"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#191D22] to-transparent" />
              <span className="absolute bottom-1.5 right-2.5 text-xs font-bold text-white">ويج</span>
            </div>
            <div className="px-2.5 py-1.5 text-[10px] font-semibold text-[#E6E8EB] text-center" dir="ltr">
              WEG · CFW500
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'catalogs',
      stepLabel: 'خطوة 2 من 5',
      title: 'الكتالوجات والمانوال الرسمية',
      subtitle: 'جميع المراجع الإنجليزية بنظام 50 هرتز / IEC من مواقع المصنعين مباشرة مع تنزيل مضغوط عالي الجودة.',
      points: [
        'لوارا: المضخات الغاطسة (4–12 هنش)، المحركات الغاطسة، والسطحية',
        'ويج: CFW500 وW22 وSSW900 وبوابة التحميل الرسمية',
        'زر تنزيل مضغوط يقلّل حجم ملفات الـ PDF مع الحفاظ على وضوحها',
      ],
      accentBg: 'linear-gradient(135deg, #004E67 0%, #0085AD 100%)',
      accentColor: '#005B78',
      renderVisual: () => (
        <div className="relative h-40 sm:h-44 w-full flex items-center justify-center">
          <div className="relative w-64 h-32 flex items-center justify-center">
            <div className="guide-float-delayed absolute right-2 top-3 w-36 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs p-3 text-white">
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <BookOpen className="w-3.5 h-3.5 text-[#9EEBFF]" />
                <span>الغاطسة 4–12 هنش</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-white/25 w-4/5" />
              <div className="mt-1.5 h-1.5 rounded-full bg-white/20 w-3/5" />
            </div>

            <div className="guide-float absolute left-2 bottom-2 w-44 rounded-2xl bg-white text-[#0B2545] p-3 shadow-xl border border-sky-100">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">50 Hz · IEC PDF</span>
                <span className="w-7 h-7 rounded-xl bg-[#0085AD] text-white flex items-center justify-center shrink-0">
                  <Download className="w-3.5 h-3.5 guide-drop" />
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>ضغط ذكي بجودة عالية</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'updates',
      stepLabel: 'خطوة 3 من 5',
      title: 'أخبار 2026–2027+ وجلب آلي',
      subtitle: 'أرشيف شامل للمنتجات الجديدة، المعارض، الأخبار، ودراسات الحالات والنشرات لكلا المصنعين.',
      points: [
        'يفحص التطبيق موقعَي المصنعين تلقائياً كل 15 دقيقة وعند الاتصال',
        'عند وصول خبر أو معرض أو منتج جديد تظهر نافذة تنبيه فورية',
        'فلتر سنوات تلقائي يظهر مباشرة عند إضافة تحديثات عام 2027 وما بعده',
      ],
      accentBg: 'linear-gradient(135deg, #191D22 0%, #262B31 55%, #0064A6 100%)',
      accentColor: '#0064A6',
      renderVisual: () => (
        <div className="relative h-40 sm:h-44 w-full flex flex-col items-center justify-center gap-3">
          <div className="relative flex items-center justify-center">
            <span className="guide-radar absolute w-16 h-16 rounded-full border-2 border-[#7FE4FF]/60" />
            <span className="guide-radar-delayed absolute w-16 h-16 rounded-full border-2 border-[#7FE4FF]/50" />
            <div className="relative z-10 w-14 h-14 rounded-2xl bg-white text-[#0B2545] shadow-xl flex items-center justify-center">
              <Bell className="w-7 h-7 text-[#0085AD]" />
              <span className="absolute -top-1.5 -left-1.5 min-w-[22px] h-[22px] rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center px-1 tabular-nums">
                +3
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-white">
            <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 py-1">
              <Package className="w-3.5 h-3.5 text-[#9EEBFF]" />
              منتجات
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 py-1">
              <Presentation className="w-3.5 h-3.5 text-[#9EEBFF]" />
              معارض
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 py-1">
              <Briefcase className="w-3.5 h-3.5 text-[#9EEBFF]" />
              حالات ونشرات
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 py-1">
              <Newspaper className="w-3.5 h-3.5 text-[#9EEBFF]" />
              أخبار
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'tools',
      stepLabel: 'خطوة 4 من 5',
      title: 'ترجمة، استماع صوتي، وملخص عملي',
      subtitle: 'اقرأ التفاصيل كاملة وتصفّح الترجمة العربية واستمع إليها بصوت واضح دون مغادرة التطبيق.',
      points: [
        'زر «عرض تفاصيل أكثر» لجلب النص الكامل للمقال مباشرة',
        'زر «ترجمة» فورية و«استماع صوتي» عربي مضبوط النطق الفني',
        'زر «ملخص للسوق اليمنية» يوضح الفائدة العملية في الآبار والمشاريع',
      ],
      accentBg: 'linear-gradient(135deg, #0B2545 0%, #006B8C 100%)',
      accentColor: '#0B2545',
      renderVisual: () => (
        <div className="relative h-40 sm:h-44 w-full flex items-center justify-center px-4">
          <div className="w-full max-w-xs rounded-2xl bg-white/95 text-[#0B2545] p-3.5 shadow-xl space-y-3">
            <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
              <div className="rounded-xl bg-sky-50 border border-sky-200 py-2 px-1 flex flex-col items-center gap-1">
                <Languages className="w-4 h-4 text-[#0085AD]" />
                <span>ترجمة</span>
              </div>
              <div className="rounded-xl bg-[#0B2545] text-white py-2 px-1 flex flex-col items-center gap-1">
                <Volume2 className="w-4 h-4 text-[#7FE4FF]" />
                <span>استماع</span>
              </div>
              <div className="rounded-xl bg-slate-100 border border-slate-200 py-2 px-1 flex flex-col items-center gap-1">
                <FileText className="w-4 h-4 text-[#005B78]" />
                <span>ملخص</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 h-8 rounded-xl bg-slate-100 px-4">
              {[0, 120, 240, 360, 480, 300, 180, 90, 210, 390, 150, 60].map((delay, idx) => (
                <span
                  key={idx}
                  className="guide-wave-bar w-1.5 rounded-full bg-[#0085AD]"
                  style={{
                    height: `${idx % 3 === 0 ? 22 : idx % 2 === 0 ? 16 : 10}px`,
                    animationDelay: `${delay}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'sync',
      stepLabel: 'خطوة 5 من 5',
      title: 'تثبيت على الهاتف ومزامنة اختيارية',
      subtitle: 'يعمل التطبيق كتطبيق هاتف حقيقي حتى بدون إنترنت، مع خيار مزامنة حسابك سحابياً متى شئت.',
      points: [
        'أضف التطبيق إلى الشاشة الرئيسية في iPhone أو Samsung لفتحه فوراً',
        'الأخبار والكتالوجات المحفوظة تبقى متاحة دائماً عند ضعف الشبكة',
        'اضغط أيقونة السحابة في الأعلى لربط ترجماتك وملخصاتك بحساب Google اختيارياً',
      ],
      accentBg: 'linear-gradient(135deg, #005B78 0%, #0F3A52 55%, #191D22 100%)',
      accentColor: '#0085AD',
      renderVisual: () => (
        <div className="relative h-40 sm:h-44 w-full flex items-center justify-center gap-5 px-4">
          <div className="guide-float flex flex-col items-center gap-1.5 rounded-2xl bg-white/15 border border-white/25 px-5 py-4 text-white">
            <Smartphone className="w-8 h-8 text-[#9EEBFF]" />
            <span className="text-[11px] font-bold">تطبيق هاتف سريع</span>
          </div>

          <div className="flex flex-col gap-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#7FE4FF]/90" />
            <span className="w-2 h-2 rounded-full bg-white/60" />
            <span className="w-2 h-2 rounded-full bg-[#7FE4FF]/90" />
          </div>

          <div className="guide-float-delayed flex flex-col items-center gap-1.5 rounded-2xl bg-white text-[#0B2545] px-5 py-4 shadow-xl">
            <Cloud className="w-8 h-8 text-emerald-600" />
            <span className="text-[11px] font-bold">مزامنة اختيارية</span>
          </div>
        </div>
      ),
    },
  ];

  const current = slides[step];
  const isLast = step === total - 1;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx > 0) handleNext();
    else handlePrev();
  };

  return (
    <div
      className="guide-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#071929]/75 backdrop-blur-xs p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-guide-title"
      onClick={onClose}
    >
      <div
        className="guide-modal w-full max-w-md max-h-[90dvh] rounded-3xl bg-white border border-slate-200 shadow-[0_24px_70px_rgba(7,25,41,0.45)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Animated Showcase Stage */}
        <div
          className="relative pt-3 pb-2 text-white shrink-0 transition-all duration-300"
          style={{ background: current.accentBg }}
        >
          <div className="px-4 flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-bold text-white/90 tabular-nums">
              {current.stepLabel}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[34px] min-h-[34px] rounded-xl bg-white/15 hover:bg-white/25 inline-flex items-center justify-center text-white cursor-pointer"
              aria-label="إغلاق الدليل"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div key={current.id} className="guide-slide-enter">
            {current.renderVisual()}
          </div>
        </div>

        {/* Slide Copy */}
        <div key={`copy-${current.id}`} className="guide-slide-enter p-4 sm:p-5 overflow-y-auto flex-1 space-y-3">
          <div className="space-y-1.5 text-right">
            <h2 id="app-guide-title" className="text-lg sm:text-xl font-bold text-[#0B2545] leading-snug">
              {current.title}
            </h2>
            <p className="text-[13.5px] text-slate-600 leading-[1.8]">
              {current.subtitle}
            </p>
          </div>

          <ul className="space-y-2">
            {current.points.map((pt) => (
              <li
                key={pt}
                className="flex items-start gap-2.5 rounded-2xl bg-slate-50 border border-slate-100 px-3 py-2 text-[13px] font-medium text-slate-800 leading-relaxed"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 mt-2"
                  style={{ backgroundColor: current.accentColor }}
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Progress Dots + Equal-Width Controls */}
        <div className="px-4 py-3.5 border-t border-slate-100 bg-slate-50/80 space-y-3 shrink-0">
          <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="خطوات الدليل">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === step}
                aria-label={s.stepLabel}
                onClick={() => setStep(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === step ? 'w-7 bg-[#0085AD]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-[#0B2545] hover:bg-slate-100 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 shrink-0" />
                <span>السابق</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                تخطي الدليل
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
              style={{ backgroundColor: current.accentColor }}
            >
              <span>{isLast ? 'ابدأ الاستخدام' : 'التالي'}</span>
              {isLast ? (
                <ArrowLeft className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronLeft className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
