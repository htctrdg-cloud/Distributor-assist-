import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Languages,
  Newspaper,
  Package,
  Presentation,
  RefreshCw,
  Volume2,
  X,
} from 'lucide-react';
import { forceClearCacheAndUpdate } from '../lib/appUpdater';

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

const IPhoneInstallSvg: React.FC = () => (
  <div className="h-44 sm:h-48 w-full flex items-center justify-center gap-2.5 sm:gap-5 px-2.5 sm:px-3">
    {/* Phone mockup with Safari Share icon */}
    <svg
      viewBox="0 0 150 185"
      className="h-36 sm:h-44 w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.35)] shrink-0"
      role="img"
      aria-label="خطوات التثبيت على آيفون عبر متصفح Safari"
    >
      {/* Phone body */}
      <rect x="10" y="6" width="130" height="173" rx="22" fill="#0F172A" stroke="#7FE4FF" strokeWidth="2.5" />
      <rect x="18" y="14" width="114" height="157" rx="16" fill="#F8FAFC" />
      {/* Dynamic Island */}
      <rect x="55" y="20" width="40" height="9" rx="4.5" fill="#0F172A" />
      {/* Mini app preview inside Safari */}
      <rect x="26" y="38" width="98" height="22" rx="6" fill="#0085AD" />
      <rect x="33" y="45" width="46" height="4" rx="2" fill="#FFFFFF" opacity="0.95" />
      <rect x="33" y="52" width="28" height="3" rx="1.5" fill="#9EEBFF" />
      <rect x="26" y="66" width="46" height="42" rx="7" fill="#E0F4FA" stroke="#0085AD" strokeWidth="1" />
      <rect x="78" y="66" width="46" height="42" rx="7" fill="#262B31" />
      {/* Safari Share Sheet callout */}
      <rect x="24" y="114" width="102" height="26" rx="7" fill="#FFFFFF" stroke="#0085AD" strokeWidth="1.5" />
      <rect x="31" y="121" width="14" height="14" rx="3" fill="#0085AD" />
      <line x1="38" y1="124" x2="38" y2="132" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="34" y1="128" x2="42" y2="128" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <text x="86" y="131" textAnchor="middle" fill="#0B2545" fontSize="8.5" fontWeight="700" fontFamily="sans-serif">
        الشاشة الرئيسية
      </text>
      {/* Safari bottom toolbar */}
      <rect x="18" y="144" width="114" height="27" rx="0" fill="#E2E8F0" />
      {/* Animated pulsing ring on Share button */}
      <circle cx="75" cy="157" r="14" fill="none" stroke="#0085AD" strokeWidth="2" opacity="0.65" className="guide-radar" />
      <circle cx="75" cy="157" r="11" fill="#0085AD" />
      {/* Share Icon (Square with arrow up) */}
      <rect x="70" y="154" width="10" height="8" rx="1.5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
      <line x1="75" y1="158" x2="75" y2="149.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <polyline points="72,152.5 75,149.5 78,152.5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>

    {/* Crisp numbered step badges beside illustration */}
    <div className="space-y-2 text-right max-w-[165px]">
      <div className="rounded-xl bg-white/15 border border-white/25 px-2.5 py-2 text-white">
        <div className="text-[11px] font-bold text-[#9EEBFF]">1. افتح في Safari</div>
        <div className="text-[10px] text-white/90 leading-snug">اضغط زر المشاركة بالأسفل</div>
      </div>
      <div className="rounded-xl bg-white/15 border border-white/25 px-2.5 py-2 text-white">
        <div className="text-[11px] font-bold text-[#9EEBFF]">2. إضافة للشاشة الرئيسية</div>
        <div className="text-[10px] text-white/90 leading-snug">Add to Home Screen (+)</div>
      </div>
      <div className="rounded-xl bg-white text-[#0B2545] px-2.5 py-1.5 shadow-md">
        <div className="text-[11px] font-bold">3. اضغط «إضافة» (Add)</div>
      </div>
    </div>
  </div>
);

const AndroidInstallSvg: React.FC = () => (
  <div className="h-44 sm:h-48 w-full flex items-center justify-center gap-2.5 sm:gap-5 px-2.5 sm:px-3">
    {/* Android / Samsung phone mockup with Chrome 3-dots menu */}
    <svg
      viewBox="0 0 150 185"
      className="h-36 sm:h-44 w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.38)] shrink-0"
      role="img"
      aria-label="خطوات التثبيت على أندرويد وسامسونج عبر متصفح Chrome"
    >
      {/* Phone body */}
      <rect x="10" y="6" width="130" height="173" rx="18" fill="#191D22" stroke="#93C5FD" strokeWidth="2.5" />
      <rect x="18" y="14" width="114" height="157" rx="12" fill="#F8FAFC" />
      {/* Camera punch-hole */}
      <circle cx="75" cy="21" r="2.8" fill="#191D22" />
      {/* Chrome top bar */}
      <rect x="18" y="28" width="114" height="22" fill="#E2E8F0" />
      <rect x="26" y="34" width="76" height="10" rx="5" fill="#FFFFFF" />
      {/* Animated pulsing highlight on Chrome 3-dots menu */}
      <circle cx="116" cy="39" r="13" fill="none" stroke="#0064A6" strokeWidth="2" opacity="0.65" className="guide-radar" />
      <circle cx="116" cy="39" r="9" fill="#0064A6" />
      <circle cx="116" cy="34.5" r="1.4" fill="#FFFFFF" />
      <circle cx="116" cy="39" r="1.4" fill="#FFFFFF" />
      <circle cx="116" cy="43.5" r="1.4" fill="#FFFFFF" />
      {/* Popup menu card */}
      <rect x="42" y="53" width="84" height="58" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
      <rect x="48" y="61" width="52" height="4" rx="2" fill="#CBD5E1" />
      <rect x="46" y="71" width="76" height="20" rx="5" fill="#0064A6" />
      <text x="84" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="700" fontFamily="sans-serif">
        تثبيت التطبيق
      </text>
      <rect x="48" y="97" width="44" height="4" rx="2" fill="#CBD5E1" />
      {/* Mini app preview below */}
      <rect x="26" y="118" width="46" height="42" rx="7" fill="#E0F4FA" stroke="#0085AD" strokeWidth="1" />
      <rect x="78" y="118" width="46" height="42" rx="7" fill="#262B31" />
      {/* Home gesture bar */}
      <rect x="57" y="164" width="36" height="3" rx="1.5" fill="#94A3B8" />
    </svg>

    {/* Crisp numbered step badges beside illustration */}
    <div className="space-y-2 text-right max-w-[165px]">
      <div className="rounded-xl bg-white/15 border border-white/25 px-2.5 py-2 text-white">
        <div className="text-[11px] font-bold text-[#9EEBFF]">1. افتح في Chrome</div>
        <div className="text-[10px] text-white/90 leading-snug">اضغط القائمة الثلاثية (⋮) بالأعلى</div>
      </div>
      <div className="rounded-xl bg-white/15 border border-white/25 px-2.5 py-2 text-white">
        <div className="text-[11px] font-bold text-[#9EEBFF]">2. تثبيت التطبيق</div>
        <div className="text-[10px] text-white/90 leading-snug">Install app / إضافة للشاشة</div>
      </div>
      <div className="rounded-xl bg-white text-[#0B2545] px-2.5 py-1.5 shadow-md">
        <div className="text-[11px] font-bold">3. أكّد التثبيت (Install)</div>
      </div>
    </div>
  </div>
);

export const AppGuideModal: React.FC<AppGuideModalProps> = ({
  open,
  onClose,
  onStart,
  lowaraImage,
  wegImage,
}) => {
  const [step, setStep] = useState(0);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateNote, setUpdateNote] = useState('');
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setStep(0);
      setUpdateNote('');
    }
  }, [open]);

  const handleManualUpdate = async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    setUpdateNote('');
    const res = await forceClearCacheAndUpdate();
    if (res === 'offline') {
      setCheckingUpdate(false);
      setUpdateNote('لا يوجد اتصال بالإنترنت حالياً.');
    }
  };

  const total = 6;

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
      stepLabel: 'خطوة 1 من 6',
      title: 'مرحباً بك في مساعد الموزع',
      subtitle: 'بوابة واحدة تجمع لك كل جديد مصنعَي لوارا (Xylem) وويج (WEG) بتصميم متناسق على الجوال والتابلت والحاسوب.',
      points: [
        'دخول مباشر وسريع من أي هاتف بدون تسجيل حساب أو قيود',
        'بطاقتان واضحتان: لوارا بالأزرق الرسمي وويج بلون CFW500 الصناعي',
        'تنقل أفقي باللمس أو فهرس منظم بدون تمرير طويل',
      ],
      accentBg: 'linear-gradient(135deg, #071929 0%, #005B78 55%, #0085AD 100%)',
      accentColor: '#0085AD',
      renderVisual: () => (
        <div className="relative h-44 sm:h-48 w-full flex items-center justify-center gap-3 px-3">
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
      stepLabel: 'خطوة 2 من 6',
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
        <div className="relative h-44 sm:h-48 w-full flex items-center justify-center">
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
      stepLabel: 'خطوة 3 من 6',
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
        <div className="relative h-44 sm:h-48 w-full flex flex-col items-center justify-center gap-3">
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

          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold text-white px-2">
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
            <span className="inline-flex items-center gap-1 rounded-xl bg-white/15 border border-white/20 px-2.5 py-1">
              <Newspaper className="w-3.5 h-3.5 text-[#9EEBFF]" />
              أخبار
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'tools',
      stepLabel: 'خطوة 4 من 6',
      title: 'ترجمة، استماع صوتي، وملخص التطبيق',
      subtitle: 'اقرأ التفاصيل كاملة وتصفّح الترجمة العربية واستمع إليها بصوت واضح دون مغادرة التطبيق.',
      points: [
        'زر «عرض تفاصيل أكثر» لجلب النص الكامل للمقال مباشرة',
        'زر «ترجمة» فورية و«استماع صوتي» عربي مضبوط النطق الفني',
        'زر «ملخص التطبيق» يجمع الفكرة وأبرز الموديلات والتطبيق العملي للمنتج',
      ],
      accentBg: 'linear-gradient(135deg, #0B2545 0%, #006B8C 100%)',
      accentColor: '#0B2545',
      renderVisual: () => (
        <div className="relative h-44 sm:h-48 w-full flex items-center justify-center px-4">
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
      id: 'install-iphone',
      stepLabel: 'خطوة 5 من 6',
      title: 'تثبيت التطبيق على آيفون (iPhone)',
      subtitle: 'ثبّت التطبيق كأيقونة مستقلة على شاشة هاتفك ليعمل بملء الشاشة وحتى عند ضعف الاتصال.',
      points: [
        'افتح رابط التطبيق باستخدام متصفح Safari',
        'اضغط أيقونة المشاركة (مربع يخرج منه سهم للأعلى) في الشريط السفلي',
        'اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen) ثم اضغط «إضافة»',
      ],
      accentBg: 'linear-gradient(135deg, #005B78 0%, #0085AD 100%)',
      accentColor: '#0085AD',
      renderVisual: () => <IPhoneInstallSvg />,
    },
    {
      id: 'install-android',
      stepLabel: 'خطوة 6 من 6',
      title: 'تثبيت التطبيق على أندرويد / سامسونج',
      subtitle: 'أضف التطبيق إلى شاشة هاتفك خلال ثوانٍ من متصفح Chrome أو عبر زر التثبيت داخل التطبيق.',
      points: [
        'افتح رابط التطبيق باستخدام متصفح Chrome',
        'اضغط القائمة الثلاثية (⋮) أعلى الشاشة أو زر التثبيت الظاهر في الأعلى',
        'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» ثم أكّد التثبيت',
      ],
      accentBg: 'linear-gradient(135deg, #191D22 0%, #262B31 55%, #0064A6 100%)',
      accentColor: '#0064A6',
      renderVisual: () => <AndroidInstallSvg />,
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
        className="guide-modal w-full max-w-md sm:max-w-lg max-h-[90dvh] min-h-0 rounded-3xl bg-white border border-slate-200 shadow-[0_24px_70px_rgba(7,25,41,0.45)] overflow-hidden flex flex-col"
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
        <div key={`copy-${current.id}`} className="guide-slide-enter p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 overscroll-contain space-y-3">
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

          <div className="pt-1 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
            <button
              type="button"
              onClick={() => void handleManualUpdate()}
              disabled={checkingUpdate}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-[#0085AD] disabled:opacity-60 cursor-pointer text-right leading-snug"
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${checkingUpdate ? 'animate-spin' : ''}`} />
              <span>{checkingUpdate ? 'جارٍ التحديث وتنظيف الذاكرة المؤقتة...' : 'تحديث التطبيق وتنظيف الذاكرة المؤقتة'}</span>
            </button>
            {updateNote && <span className="text-[11px] font-semibold text-amber-700 leading-snug">{updateNote}</span>}
          </div>
        </div>
      </div>
    </div>
  );
};
