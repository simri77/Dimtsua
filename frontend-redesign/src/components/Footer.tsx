import React from 'react';
import { Link } from 'react-router-dom';
import { Wifi } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { t, lowBandwidthMode, toggleLowBandwidthMode, isAuthenticated } =
    useAppState();

  return (
    <footer className="bg-[#30243C] dark:bg-[#17121F] text-white border-t border-[#563477]/50 dark:border-[#A98BCB]/20 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" />
              <p className="text-base font-bold text-white">
                {t.brandName}{' '}
                <span className="text-[#D6B879]">({t.brandEthiopic})</span>
              </p>
            </div>
            <p className="mt-3.5 text-sm text-[#E8DDF1]/80 dark:text-[#C2B8CB] leading-relaxed">
              {t.footer.tagline}
            </p>

            <button
              type="button"
              onClick={toggleLowBandwidthMode}
              aria-pressed={lowBandwidthMode}
              className={`mt-5 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                lowBandwidthMode
                  ? 'bg-[#D6B879] text-[#30243C] border-[#D6B879]'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lowBandwidthMode
                  ? 'Low-Bandwidth Mode: On'
                  : 'Switch to Low-Bandwidth Mode'}
              </span>
            </button>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#D6B879]">
              {t.footer.platformLinks}
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#E8DDF1]/85 dark:text-[#C2B8CB]">
              <li>
                <Link to="/need-help" className="hover:text-[#D6B879] transition-colors">
                  I Need Help
                </Link>
              </li>
              <li>
                <Link to="/find-help" className="hover:text-[#D6B879] transition-colors">
                  Find Help Directory
                </Link>
              </li>
              <li>
                <Link to="/ask-question" className="hover:text-[#D6B879] transition-colors">
                  Ask a Question
                </Link>
              </li>
              <li>
                <Link to="/share-story" className="hover:text-[#D6B879] transition-colors">
                  Share a Story
                </Link>
              </li>
              <li>
                <Link to="/stories" className="hover:text-[#D6B879] transition-colors">
                  Community Stories
                </Link>
              </li>
              {isAuthenticated ? (
                <li>
                  <Link to="/follow-up" className="hover:text-[#D6B879] transition-colors">
                    Follow Up on a Request
                  </Link>
                </li>
              ) : (
                <li>
                  <Link to="/login" className="hover:text-[#D6B879] transition-colors">
                    Login
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#D6B879]">
              {t.footer.supportLinks}
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#E8DDF1]/85 dark:text-[#C2B8CB]">
              <li>
                <Link to="/about" className="hover:text-[#D6B879] transition-colors">
                  About Her Voice
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#D6B879] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/privacy-safety" className="hover:text-[#D6B879] transition-colors">
                  Privacy &amp; Safety
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#D6B879] transition-colors">
                  Help &amp; FAQ
                </Link>
              </li>
              <li>
                <Link to="/emergency" className="hover:text-[#D6B879] transition-colors">
                  Emergency Information
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-[#D6B879]">
                {t.footer.privacyTitle}
              </p>
              <p className="mt-2 text-xs text-[#E8DDF1]/80 dark:text-[#C2B8CB] leading-relaxed">
                {t.footer.privacyNote}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#D6B879]">
                {t.footer.contactTitle}
              </p>
              <p className="mt-1.5 text-xs text-[#E8DDF1]/80 dark:text-[#C2B8CB] leading-relaxed">
                {t.footer.contactDemoNote}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#E8DDF1]/70 dark:text-[#C2B8CB]">
          <p>{t.footer.copyright}</p>
          <p>
            Explicit consent before referrals · Demonstration data only
          </p>
        </div>
      </div>
    </footer>
  );
};
