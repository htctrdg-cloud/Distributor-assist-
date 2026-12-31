import React from 'react';
import { CheckCircle2, Download, Loader2, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallPrompt: React.FC = () => {
  const { isInstallable, isInstalling, isStandalone, isInstalled, isIOS, install, openIOSGuide } =
    usePWAInstall();

  if (isStandalone || isInstalled) return null;

  if (isInstalling) {
    return (
      <button
        type="button"
        disabled
        className="min-h-[34px] sm:min-h-[40px] inline-flex items-center gap-1 sm:gap-1.5 rounded-xl bg-[#006B8C] px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold text-white opacity-90 whitespace-nowrap shrink-0 cursor-wait shadow-sm"
      >
        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
        <span>جارٍ</span>
        <span className="hidden sm:inline"> التثبيت</span>
        <span>...</span>
      </button>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[34px] sm:min-h-[40px] inline-flex items-center gap-1 sm:gap-1.5 rounded-xl bg-[#0085AD] px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold text-white hover:bg-[#006B8C] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>تثبيت</span>
        <span className="hidden sm:inline"> التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <button
        type="button"
        onClick={openIOSGuide}
        className="min-h-[34px] sm:min-h-[40px] inline-flex items-center gap-1 sm:gap-1.5 rounded-xl bg-[#0085AD] px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold text-white hover:bg-[#006B8C] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>تثبيت</span>
        <span className="hidden sm:inline"> التطبيق</span>
      </button>
    );
  }

  return null;
};

interface PWAInstallOverlaysProps {
  suppressBanner?: boolean;
}

export const PWAInstallOverlays: React.FC<PWAInstallOverlaysProps> = ({
  suppressBanner = false,
}) => {
  const {
    isInstallable,
    isInstalling,
    isStandalone,
    isInstalled,
    isIOS,
    showSuccessModal,
    showIOSGuide,
    bannerDismissed,
    install,
    openIOSGuide,
    closeIOSGuide,
    dismissBanner,
    dismissSuccessModal,
  } = usePWAInstall();

  const shouldShowBanner =
    !suppressBanner &&
    !isStandalone &&
    !isInstalled &&
    !bannerDismissed &&
    !showSuccessModal &&
    !showIOSGuide &&
    (isInstallable || isInstalling || isIOS);

  return (
    <>
      {/* Direct One-Tap Bottom Install Banner */}
      {shouldShowBanner && (
        <div
          className="install-banner-enter fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-5 sm:pb-5 pointer-events-none"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <div className="pointer-events-auto mx-auto max-w-md rounded-2xl bg-[#0B2545] text-white border border-white/15 shadow-[0_14px_38px_rgba(7,25,41,0.45)] p-3 flex items-center gap-3">
            <img
              src="/ayb-mark.png"
              alt="أيقونة التطبيق ayb"
              className="w-11 h-11 rounded-xl bg-white p-1 shrink-0 object-contain border border-white/20"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] sm:text-[13px] font-bold leading-snug">
                {isInstalling ? 'جارٍ تثبيت التطبيق على شاشتك...' : 'ثبّت التطبيق كأيقونة على شاشتك'}
              </div>
              <div className="text-[11px] text-[#B8E6F7] leading-snug mt-0.5">
                {isInstalling
                  ? 'يرجى الانتظار لحظات حتى يكتمل التثبيت'
                  : isInstallable
                    ? 'بضغطة واحدة مباشرة بدون الذهاب للإعدادات'
                    : 'إضافة سريعة ومباشرة لشاشة الآيفون الرئيسية'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isInstalling ? (
                <span className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#006B8C] px-3 text-xs font-bold text-white whitespace-nowrap">
                  <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  <span>جارٍ...</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => (isInstallable ? void install() : openIOSGuide())}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#0085AD] hover:bg-[#007194] active:scale-[0.97] px-3 text-xs font-bold text-white transition-all cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>تثبيت</span>
                </button>
              )}
              <button
                type="button"
                onClick={dismissBanner}
                className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="إخفاء"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Safari Quick Visual Sheet (Apple requires Share -> Add to Home Screen) */}
      {showIOSGuide && (
        <div
          className="guide-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={closeIOSGuide}
        >
          <div
            className="guide-modal w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl overscroll-contain"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/ayb-mark.png"
                  alt="أيقونة التطبيق ayb"
                  className="w-12 h-12 rounded-2xl border border-slate-200 bg-white p-1 shrink-0 object-contain shadow-xs"
                />
                <div className="min-w-0">
                  <h3
                    id="ios-install-title"
                    className="text-base font-bold text-[#0B2545] leading-snug"
                  >
                    تثبيت التطبيق على الآيفون
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    بدون الذهاب إلى إعدادات الهاتف
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeIOSGuide}
                className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-[#F4F8FB] border border-sky-100 p-3.5 text-center">
              <svg
                viewBox="0 0 280 76"
                className="w-full max-w-[260px] mx-auto h-auto"
                aria-hidden="true"
              >
                <rect x="6" y="10" width="76" height="56" rx="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
                <path d="M44 43V25M44 25l-6 6M44 25l6 6" stroke="#0085AD" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M35 35v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V35" stroke="#0085AD" strokeWidth="2.2" strokeLinecap="round" />
                <text x="44" y="61" textAnchor="middle" fill="#0B2545" fontSize="9.5" fontWeight="700">1. مشاركة</text>

                <path d="M98 38H87M93 33l-5 5 5 5" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 92.5 38)" />

                <rect x="102" y="10" width="76" height="56" rx="14" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
                <rect x="129" y="21" width="22" height="22" rx="6" fill="none" stroke="#0085AD" strokeWidth="2.2" />
                <path d="M140 27v10M135 32h10" stroke="#0085AD" strokeWidth="2.2" strokeLinecap="round" />
                <text x="140" y="61" textAnchor="middle" fill="#0B2545" fontSize="8.8" fontWeight="700">2. للشاشة الرئيسية</text>

                <path d="M194 38H183M189 33l-5 5 5 5" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 188.5 38)" />

                <rect x="198" y="10" width="76" height="56" rx="14" fill="#0B2545" />
                <text x="236" y="37" textAnchor="middle" fill="#7FE4FF" fontSize="14" fontWeight="800" fontFamily="system-ui, sans-serif">ayb</text>
                <text x="236" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700">3. إضافة</text>
              </svg>
            </div>

            <ol className="mt-4 space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-sky-50 text-[#0085AD] font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="flex items-center flex-wrap gap-1.5">
                  اضغط أيقونة <strong>المشاركة</strong>
                  <Share className="w-4 h-4 text-[#0085AD] inline" />
                  أسفل سفاري.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-sky-50 text-[#0085AD] font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="flex items-center flex-wrap gap-1.5">
                  اختر <strong>إضافة إلى الصفحة الرئيسية</strong>
                  <PlusSquare className="w-4 h-4 text-[#0085AD] inline" />
                  ثم <strong>إضافة</strong>.
                </span>
              </li>
            </ol>

            <p className="mt-3 text-[11px] text-slate-500 leading-relaxed text-center">
              تفرض آبل هذه النقرة السريعة في الآيفون لتأكيد وضع الأيقونة على الشاشة.
            </p>

            <button
              type="button"
              onClick={closeIOSGuide}
              className="mt-4 w-full min-h-[46px] rounded-xl bg-[#0B2545] hover:bg-[#12335C] text-sm font-bold text-white cursor-pointer transition-colors"
            >
              فهمت
            </button>
          </div>
        </div>
      )}

      {/* Install Success Confirmation Modal */}
      {showSuccessModal && (
        <div
          className="guide-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-installed-title"
          onClick={dismissSuccessModal}
        >
          <div
            className="guide-modal w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative mx-auto w-20 h-20">
              <div className="w-20 h-20 rounded-[22px] bg-white border-2 border-slate-200 shadow-lg flex items-center justify-center p-2">
                <img
                  src="/ayb-mark.png"
                  alt="أيقونة التطبيق ayb"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="absolute -bottom-1.5 -left-1.5 w-8 h-8 rounded-full bg-emerald-600 text-white border-[3px] border-white flex items-center justify-center shadow-md">
                <CheckCircle2 className="w-5 h-5" />
              </span>
            </div>

            <h3
              id="pwa-installed-title"
              className="mt-5 text-xl font-bold text-[#0B2545]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              تم التثبيت بنجاح
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-[1.8]">
              تم تثبيت تطبيق <strong>مساعد الموزع</strong> بنجاح كأيقونة على سطح شاشتك. يمكنك الآن فتحه مباشرة في أي وقت بدون المتصفح.
            </p>

            <button
              type="button"
              onClick={dismissSuccessModal}
              className="mt-6 w-full min-h-[48px] rounded-2xl bg-[#0B2545] hover:bg-[#12335C] active:scale-[0.99] text-sm font-bold text-white shadow-md transition-all cursor-pointer"
            >
              تم
            </button>
          </div>
        </div>
      )}
    </>
  );
};
