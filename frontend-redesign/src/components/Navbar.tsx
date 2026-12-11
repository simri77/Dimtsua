import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppState } from '../context/AppStateContext';
import { LanguageCode } from '../types';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    isAuthenticated,
    currentUser,
    logout,
  } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [otherLangNotice, setOtherLangNotice] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLanguage = (code: LanguageCode) => {
    setLanguage(code);
    setOtherLangNotice(false);
    setLangMenuOpen(false);
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    setLangMenuOpen(false);
    await logout();
    if (location.pathname === '/follow-up') {
      navigate('/', { replace: true });
    }
  };

  // Follow Up is hidden unless authenticated
  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/find-help', label: t.nav.findHelp },
    { to: '/ask-question', label: t.nav.askQuestion },
    { to: '/share-story', label: t.nav.shareStory },
    ...(isAuthenticated ? [{ to: '/follow-up', label: t.nav.followUp }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#17121F]/95 backdrop-blur-md border-b border-[#E8DDF1] dark:border-[#A98BCB]/20 text-[#30243C] dark:text-[#F8F5FA] shadow-[0_6px_28px_-18px_rgba(48,36,60,0.2)] dark:shadow-none transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Custom Purple Brand Emblem + Single-Line Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BrandLogo size="md" />
          <span className="font-bold text-base sm:text-lg tracking-tight text-[#30243C] dark:text-white">
            {t.brandName}{' '}
            <span className="text-[#563477] dark:text-[#C5A9DF] font-semibold">
              ({t.brandEthiopic})
            </span>
          </span>
        </Link>

        {/* Zone 2: Clean, Well-Spaced Single-Line Navigation (Safe YOU Inspired) */}
        <nav
          className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium text-[#30243C]/80 dark:text-[#E8DDF1]/85"
          aria-label="Main navigation"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative whitespace-nowrap shrink-0 py-2.5 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#563477] dark:text-[#D6B879] font-semibold'
                    : 'hover:text-[#563477] dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#563477] dark:bg-[#D6B879]"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle, Language Selector, Login / Logout, Mobile Drawer */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="min-h-[40px] min-w-[40px] rounded-full border border-[#E8DDF1] dark:border-[#A98BCB]/25 bg-[#F4EFF8] dark:bg-[#2B2036] text-[#563477] dark:text-[#D6B879] hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Language Dropdown */}
          <div className="relative" ref={langDropdownRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-haspopup="listbox"
              aria-label="Select language"
              className="min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-full border border-[#E8DDF1] dark:border-[#A98BCB]/25 bg-[#F4EFF8] dark:bg-[#2B2036] text-[#30243C] dark:text-[#F8F5FA] text-xs sm:text-sm font-medium hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe
                className="h-4 w-4 text-[#563477] dark:text-[#C5A9DF]"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{t.languageName}</span>
              <span className="sm:hidden uppercase">{language}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#563477]/75 dark:text-[#C5A9DF] transition-transform duration-200 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {langMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow p-2 z-50 text-[#30243C] dark:text-[#F8F5FA]"
                  role="listbox"
                  aria-label="Available languages"
                >
                  <div className="space-y-1">
                    {(
                      [
                        { code: 'en' as LanguageCode, label: 'English' },
                        { code: 'am' as LanguageCode, label: 'አማርኛ (Amharic)' },
                        { code: 'om' as LanguageCode, label: 'Afaan Oromoo' },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.code}
                        type="button"
                        role="option"
                        aria-selected={language === option.code}
                        onClick={() => handleSelectLanguage(option.code)}
                        className={`w-full text-left min-h-[42px] px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-between cursor-pointer ${
                          language === option.code
                            ? 'bg-[#563477] text-white'
                            : 'text-[#30243C] dark:text-[#F8F5FA] hover:bg-[#F4EFF8] dark:hover:bg-[#21192B]'
                        }`}
                      >
                        <span>{option.label}</span>
                        {language === option.code && (
                          <span className="text-xs text-[#E8DDF1] dark:text-[#D6B879]">
                            Active
                          </span>
                        )}
                      </button>
                    ))}

                    <div className="pt-1 mt-1 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20">
                      <button
                        type="button"
                        onClick={() => setOtherLangNotice((prev) => !prev)}
                        className="w-full text-left min-h-[42px] px-3 py-2 rounded-xl text-sm font-medium text-[#563477] dark:text-[#C5A9DF] hover:bg-[#F4EFF8] dark:hover:bg-[#21192B] transition-colors cursor-pointer"
                      >
                        {t.nav.otherLanguages}
                      </button>
                      {otherLangNotice && (
                        <p className="mt-1 px-3 py-2 rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] text-xs text-[#30243C] dark:text-[#C2B8CB] leading-relaxed">
                          {t.nav.otherLanguagesNotice}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Login / Logout Primary Control (Replaces Quick Exit) */}
          {!isAuthenticated ? (
            <Link
              to="/login"
              className="min-h-[40px] px-4 sm:px-5 py-1.5 rounded-full bg-[#563477] text-white hover:bg-[#30243C] dark:bg-[#D6B879] dark:text-[#17121F] dark:hover:bg-white text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{t.nav.login}</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden xl:inline text-xs font-medium text-[#563477] dark:text-[#C5A9DF] max-w-[110px] truncate">
                {currentUser?.username}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-full border border-[#563477]/30 dark:border-[#A98BCB]/35 bg-[#F4EFF8] dark:bg-[#2B2036] text-[#563477] dark:text-[#F8F5FA] hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          )}

          {/* Responsive Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.menu}
            className="lg:hidden min-h-[40px] min-w-[40px] rounded-full border border-[#E8DDF1] dark:border-[#A98BCB]/25 bg-[#F4EFF8] dark:bg-[#2B2036] text-[#30243C] dark:text-white hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] flex items-center justify-center cursor-pointer transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden bg-white dark:bg-[#17121F] border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 shadow-xl"
          >
            <nav className="px-4 py-4 flex flex-col space-y-1" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium flex items-center transition-colors ${
                      isActive
                        ? 'bg-[#563477] text-white dark:bg-[#A98BCB] dark:text-[#17121F]'
                        : 'text-[#30243C] dark:text-white/90 hover:bg-[#F4EFF8] dark:hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="pt-3 mt-2 border-t border-[#E8DDF1] dark:border-white/10 flex flex-col space-y-1.5">
                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#563477] dark:bg-[#D6B879] text-white dark:text-[#17121F] text-sm font-bold flex items-center gap-2"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{t.nav.login} (Follow Up Access)</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4EFF8] dark:bg-[#2B2036] text-[#563477] dark:text-[#F8F5FA] text-sm font-semibold flex items-center gap-2 cursor-pointer text-left"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t.nav.logout} ({currentUser?.username})
                    </span>
                  </button>
                )}

                <Link
                  to="/need-help"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold text-[#563477] dark:text-[#D6B879] hover:bg-[#F4EFF8] dark:hover:bg-white/10 flex items-center"
                >
                  {t.home.primaryCta}
                </Link>
                <Link
                  to="/privacy-safety"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm text-[#30243C]/85 dark:text-[#E8DDF1]/85 hover:bg-[#F4EFF8] dark:hover:bg-white/10 flex items-center"
                >
                  Privacy &amp; Safety
                </Link>
                <Link
                  to="/emergency"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm text-[#30243C]/85 dark:text-[#E8DDF1]/85 hover:bg-[#F4EFF8] dark:hover:bg-white/10 flex items-center"
                >
                  Emergency Information
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm text-[#30243C]/85 dark:text-[#E8DDF1]/85 hover:bg-[#F4EFF8] dark:hover:bg-white/10 flex items-center"
                >
                  Help &amp; FAQ
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
