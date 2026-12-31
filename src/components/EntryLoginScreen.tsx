import React from 'react';
import { ArrowLeft, BookOpen, ShieldCheck } from 'lucide-react';
import { PWAInstallPrompt } from './PWAInstallPrompt';

interface EntryLoginScreenProps {
  onEnter: () => void;
  onOpenGuide?: () => void;
  lowaraImage: string;
  wegImage: string;
}

export const EntryLoginScreen: React.FC<EntryLoginScreenProps> = ({
  onEnter,
  onOpenGuide,
  lowaraImage,
  wegImage,
}) => {
  return (
    <div className="min-h-dvh-safe bg-[#071929] text-white flex flex-col justify-between relative overflow-x-clip">
      {/* Subtle architectural gradient ambiance inspired by Lowara Cerulean & WEG CFW500 Slate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 85% 15%, rgba(0, 133, 167, 0.28) 0%, transparent 45%), radial-gradient(circle at 12% 88%, rgba(0, 87, 168, 0.24) 0%, transparent 48%), linear-gradient(180deg, #071929 0%, #0A2034 60%, #101A24 100%)',
        }}
      />

      {/* Top minimal utility strip */}
      <header className="relative z-10 pt-safe px-3.5 sm:px-5 pt-4 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <img
            src="/icon.svg"
            alt="شعار الموزع"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl shrink-0 border border-white/15"
          />
          <span className="text-[13px] sm:text-sm font-semibold text-white/90 leading-tight">
            بوابة الموزع المعتمد
          </span>
        </div>
        <div className="shrink-0">
          <PWAInstallPrompt />
        </div>
      </header>

      {/* Center focal identity card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 sm:px-5 py-8">
        <div className="w-full max-w-2xl">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center gap-2 text-xs font-medium text-[#84E6FF]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>الوكالة المعتمدة · الجمهورية اليمنية</span>
            </div>

            <div className="space-y-2">
              <h1
                className="text-[clamp(1.12rem,5.1vw,2.4rem)] font-bold text-white leading-tight tracking-tight sm:whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                أمين محمد اليماني وأخيه
              </h1>
              <p className="text-[15px] sm:text-lg font-semibold text-[#D6DEE6]">
                المدير العام - أمين اليماني
              </p>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-200/90 leading-[1.85] max-w-md mx-auto">
              الموزع الرسمي والوحيد في الجمهورية اليمنية لمضخات لوارا ومنتجات مصنع ويج
            </p>

            {/* Twin factory identity visual strip */}
            <div className="pt-3 grid grid-cols-2 gap-3 max-w-md mx-auto">
              <div className="rounded-2xl overflow-hidden border-2 border-[#0085AD] bg-[#0085AD]">
                <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-white">
                  <img
                    src={lowaraImage}
                    alt="مضخات لوارا"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#005B78] via-[#0085AD]/75 to-transparent" />
                  <div className="absolute bottom-2 right-3 left-3 text-right">
                    <div className="text-sm font-bold text-white leading-tight">لوارا</div>
                    <div className="text-[10px] text-[#E6FAFF] font-semibold" dir="ltr">
                      Lowara · Xylem · 50 Hz
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border-2 border-[#0064A6] bg-[#262B31]">
                <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-[#262B31]">
                  <img
                    src={wegImage}
                    alt="منتجات ويج CFW500"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#191D22] via-[#262B31]/80 to-transparent" />
                  <div className="absolute bottom-2 right-3 left-3 text-right">
                    <div className="text-sm font-bold text-white leading-tight">ويج</div>
                    <div className="text-[10px] text-[#E6E8EB] font-semibold" dir="ltr">
                      WEG · CFW500 · 50 Hz
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Entry CTA */}
            <div className="pt-5 max-w-md mx-auto space-y-2.5">
              <button
                type="button"
                onClick={onEnter}
                className="group w-full min-h-[54px] inline-flex items-center justify-center gap-3 rounded-2xl bg-[#0085AD] hover:bg-[#007194] active:scale-[0.99] px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-[#0085AD]/30 transition-all cursor-pointer border border-[#7FE4FF]/40"
              >
                <span>تسجيل دخول الموزع</span>
                <ArrowLeft className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-1" />
              </button>

              {onOpenGuide && (
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/16 border border-white/20 px-4 py-2.5 text-sm font-semibold text-[#D6F5FF] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>دليل التطبيق السريع</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Quiet footer */}
      <footer className="relative z-10 pb-safe px-5 pb-5 text-center text-[11px] text-slate-400">
        دخول مباشر إلى كتالوجات وأخبار ومعارض ومنتجات لوارا وويج
      </footer>
    </div>
  );
};
