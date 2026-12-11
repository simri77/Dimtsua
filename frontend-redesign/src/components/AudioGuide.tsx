import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

interface AudioGuideProps {
  title: string;
  transcript: string;
  durationLabel?: string;
  variant?: 'light' | 'dark';
}

export const AudioGuide: React.FC<AudioGuideProps> = ({
  title,
  transcript,
  durationLabel = '0:35',
  variant = 'light',
}) => {
  const { language } = useAppState();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  const isDarkSurface = variant === 'dark';

  const stopPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    setIsPlaying(true);
    if (progress >= 100) {
      setProgress(0);
    }

    if (
      language === 'en' &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(transcript);
        utterance.rate = 0.92;
        utterance.onend = () => {
          setIsPlaying(false);
          setProgress(100);
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
        };
        utterance.onerror = () => {};
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback to timer preview
      }
    }

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    timerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          stopPlayback();
          return 100;
        }
        return prev + 2.5;
      });
    }, 350);
  };

  const handleRestart = () => {
    stopPlayback();
    setProgress(0);
  };

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-colors duration-200 ${
        isDarkSurface
          ? 'border-[#A98BCB]/35 bg-[#30243C]/85 dark:bg-[#2B2036]/90 backdrop-blur-md text-white'
          : 'border-[#E8DDF1] dark:border-[#A98BCB]/25 bg-white dark:bg-[#2B2036] text-[#30243C] dark:text-[#F8F5FA] hv-card-shadow'
      }`}
      role="region"
      aria-label={`Audio guidance: ${title}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`h-11 w-11 shrink-0 rounded-xl flex items-center justify-center ${
              isDarkSurface
                ? 'bg-[#563477] text-[#D6B879]'
                : 'bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#C5A9DF]'
            }`}
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p
              className={`text-sm font-semibold ${
                isDarkSurface ? 'text-white' : 'text-[#30243C] dark:text-[#F8F5FA]'
              }`}
            >
              {title}
            </p>
            <p
              className={`text-xs mt-0.5 tabular-nums ${
                isDarkSurface
                  ? 'text-[#E8DDF1]/80'
                  : 'text-[#563477]/80 dark:text-[#C2B8CB]'
              }`}
            >
              Audio guidance placeholder · {durationLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
              isDarkSurface
                ? 'bg-[#D6B879] text-[#30243C] hover:bg-white'
                : 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] hover:bg-[#30243C] dark:hover:bg-[#C5A9DF]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Listen</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart audio guidance"
            className={`min-h-[44px] min-w-[44px] rounded-xl border transition-colors inline-flex items-center justify-center cursor-pointer ${
              isDarkSurface
                ? 'border-[#A98BCB]/40 bg-white/10 text-white hover:bg-white/20'
                : 'border-[#E8DDF1] dark:border-[#A98BCB]/25 bg-[#F4EFF8]/60 dark:bg-[#21192B] text-[#30243C] dark:text-[#F8F5FA] hover:bg-[#E8DDF1] dark:hover:bg-[#30243C]'
            }`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <div
          className={`h-2 w-full rounded-full overflow-hidden ${
            isDarkSurface ? 'bg-white/15' : 'bg-[#F4EFF8] dark:bg-[#21192B]'
          }`}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Audio playback progress"
        >
          <div
            className={`h-full transition-all duration-300 ${
              isDarkSurface ? 'bg-[#D6B879]' : 'bg-[#563477] dark:bg-[#A98BCB]'
            }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <p
          className={`text-xs mt-2 leading-relaxed ${
            isDarkSurface
              ? 'text-[#E8DDF1]/85'
              : 'text-[#30243C]/75 dark:text-[#C2B8CB]'
          }`}
        >
          {transcript}
        </p>
      </div>
    </div>
  );
};
