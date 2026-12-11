import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgressBar } from './MotionPrimitives';
import { useAppState } from '../context/AppStateContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, t, lowBandwidthMode, toggleLowBandwidthMode } = useAppState();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4EFF8] text-[#30243C] dark:bg-[#17121F] dark:text-[#F8F5FA] transition-colors duration-200">
      <ScrollProgressBar />
      <Navbar />

      {language !== 'en' && t.safetyNotice.pendingTranslationBanner && (
        <div className="bg-[#E8DDF1]/80 dark:bg-[#21192B] border-b border-[#D6B879]/50 dark:border-[#D6B879]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-[#30243C] dark:text-[#F8F5FA]">
            {t.safetyNotice.pendingTranslationBanner}
          </div>
        </div>
      )}

      {lowBandwidthMode && (
        <div className="bg-white dark:bg-[#21192B] border-b border-[#E8DDF1] dark:border-[#A98BCB]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between text-xs text-[#563477] dark:text-[#C5A9DF]">
            <span>Low-Bandwidth Mode active (images &amp; animations simplified)</span>
            <button
              type="button"
              onClick={toggleLowBandwidthMode}
              className="font-semibold underline underline-offset-2 cursor-pointer"
            >
              Restore visuals
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  );
};
