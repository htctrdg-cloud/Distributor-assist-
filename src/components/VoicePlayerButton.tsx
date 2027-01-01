import React, { useEffect, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { subscribeSpeechState, toggleSpeakArabic, type SpeechState } from '../lib/speech';

interface VoicePlayerButtonProps {
  id: string;
  text: string;
  label?: string;
  compact?: boolean;
  onPrepareText?: () => Promise<string>;
}

export const VoicePlayerButton: React.FC<VoicePlayerButtonProps> = ({
  id,
  text,
  label = 'استماع',
  compact = false,
  onPrepareText,
}) => {
  const [speechState, setSpeechState] = useState<SpeechState>({
    activeId: null,
    status: 'idle',
  });

  useEffect(() => {
    return subscribeSpeechState(setSpeechState);
  }, []);

  const isActive = speechState.activeId === id;
  const isLoading = isActive && speechState.status === 'loading';
  const isPlaying = isActive && speechState.status === 'playing';

  return (
    <button
      type="button"
      onClick={() => toggleSpeakArabic(id, text, onPrepareText)}
      className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
        isActive
          ? 'bg-[#0B2545] border-[#0B2545] text-white'
          : 'bg-white border-slate-200 text-[#0B2545] hover:bg-slate-50'
      } ${compact ? 'w-full min-w-0 px-2.5 py-2' : 'shrink-0 px-3.5 py-2'}`}
      aria-label={isActive ? 'إيقاف القراءة الصوتية' : 'تشغيل الصوت'}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
      ) : isPlaying ? (
        <Square className="w-3.5 h-3.5 shrink-0 fill-current" />
      ) : (
        <Volume2 className="w-4 h-4 shrink-0" />
      )}
      <span className="leading-tight text-center">{isLoading ? 'جاري التحميل...' : isPlaying ? 'إيقاف' : label}</span>
    </button>
  );
};
