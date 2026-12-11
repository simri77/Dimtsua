import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  HeartHandshake,
  HelpCircle,
  Lock,
  MapPin,
  Scale,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { AudioGuide } from '../components/AudioGuide';
import { SafeImage } from '../components/SafeImage';
import { CommunityAvatars } from '../components/CommunityAvatars';
import {
  CinematicHeroBackdrop,
  FadeInUp,
  HeroSlide,
  PageTransition,
  ScrollReveal,
  SlideIn,
  StaggerGrid,
  StaggerItem,
  TextReveal,
} from '../components/MotionPrimitives';
import { LanguageCode, SupportCategory } from '../types';

const HERO_SLIDES: HeroSlide[] = [
  {
    src: 'https://media.istockphoto.com/id/2263863958/photo/young-african-women-carrying-water-from-the-well-ethiopia-africa.jpg?s=612x612&w=0&k=20&c=YztNEG_foPkvwvorfITHAKVLET34xGtmmyAYMGJ6bfM=',
    alt: 'Young Ethiopian women carrying water together from a community well',
    objectPosition: 'object-[62%_22%] sm:object-[64%_22%] lg:object-[66%_20%]',
    motionPreset: {
      scale: [1.03, 1.15, 1.07],
      x: ['1.6%', '-2.2%', '0.4%'],
      y: ['1.0%', '-1.4%', '0.3%'],
    },
    desktopOverlayGradient:
      'linear-gradient(96deg, rgba(29, 21, 40, 0.90) 0%, rgba(48, 36, 60, 0.78) 34%, rgba(86, 52, 119, 0.36) 66%, rgba(48, 36, 60, 0.18) 100%)',
    mobileOverlayGradient:
      'linear-gradient(180deg, rgba(48, 36, 60, 0.50) 0%, rgba(48, 36, 60, 0.80) 50%, rgba(29, 21, 40, 0.94) 100%)',
  },
  {
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRb6e4m0v8UG4vrpdSXHNJ3V4rVLnsQKdak9e9h1lIh5kVp5wbVFmfu6Ms&s=10',
    alt: 'Ethiopian community members together in a rural setting',
    objectPosition: 'object-[56%_22%] sm:object-[60%_20%] lg:object-[64%_20%]',
    motionPreset: {
      scale: [1.14, 1.03, 1.09],
      x: ['-2.2%', '2.0%', '-0.5%'],
      y: ['-0.8%', '1.2%', '-0.4%'],
    },
    desktopOverlayGradient:
      'linear-gradient(96deg, rgba(29, 21, 40, 0.88) 0%, rgba(48, 36, 60, 0.74) 36%, rgba(86, 52, 119, 0.34) 68%, rgba(48, 36, 60, 0.16) 100%)',
    mobileOverlayGradient:
      'linear-gradient(180deg, rgba(48, 36, 60, 0.48) 0%, rgba(48, 36, 60, 0.78) 50%, rgba(29, 21, 40, 0.93) 100%)',
  },
  {
    src: 'https://res.cloudinary.com/tearfund/image/fetch/c_scale,w_1248/f_auto/https://www.tearfund.org/-/media/tearfund/images/stories/2022/05/ethiopiahungercrisis-inpage-rs127310-creditchrishoskinstearfund.jpg',
    alt: 'Ethiopian women and families in a rural community gathering',
    objectPosition: 'object-[64%_22%] sm:object-[66%_20%] lg:object-[68%_18%]',
    motionPreset: {
      scale: [1.04, 1.16, 1.06],
      x: ['-1.4%', '2.2%', '-0.4%'],
      y: ['1.4%', '-1.4%', '0.2%'],
    },
    desktopOverlayGradient:
      'linear-gradient(96deg, rgba(29, 21, 40, 0.90) 0%, rgba(48, 36, 60, 0.76) 35%, rgba(86, 52, 119, 0.36) 66%, rgba(48, 36, 60, 0.18) 100%)',
    mobileOverlayGradient:
      'linear-gradient(180deg, rgba(48, 36, 60, 0.52) 0%, rgba(48, 36, 60, 0.80) 50%, rgba(29, 21, 40, 0.94) 100%)',
  },
];

const PRIVACY_EXTERNAL_IMAGE_URL =
  'https://media.istockphoto.com/id/2218385289/photo/3d-glass-holographic-transparent-padlock-icon-render-crystal-lock-with-blue-purple-gradient.jpg?s=612x612&w=0&k=20&c=o5SCJIyb486MVR-_wZEblrRrJFVOCoAgalSBzBsnTio=';

const QUESTIONS_EXTERNAL_IMAGE_URL =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeFxQ47-NXo0h7Efc7iC17BZELPwYy0LaO95rreJnr4Q&s=10';

export const HomePage: React.FC = () => {
  const { language, confirmLanguage, languageConfirmed, lowBandwidthMode, isAuthenticated, t } =
    useAppState();
  const [showOtherNotice, setShowOtherNotice] = useState(false);

  const supportCategories: {
    category: SupportCategory;
    index: string;
    title: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      category: 'Counseling',
      index: '01',
      title: 'Counseling & Emotional Care',
      description: 'Speak privately with trained female listeners at your own pace.',
      icon: <HeartHandshake className="h-5 w-5 text-[#D6B879]" aria-hidden="true" />,
    },
    {
      category: 'Legal help',
      index: '02',
      title: 'Legal Help & Rights',
      description: 'Understand your legal options before deciding whether to report.',
      icon: <Scale className="h-5 w-5 text-[#D6B879]" aria-hidden="true" />,
    },
    {
      category: 'Healthcare',
      index: '03',
      title: 'Confidential Healthcare',
      description: 'Find clinics offering respectful medical and adolescent care.',
      icon: <Stethoscope className="h-5 w-5 text-[#D6B879]" aria-hidden="true" />,
    },
    {
      category: 'Safety support',
      index: '04',
      title: 'Safety Planning Support',
      description: 'Explore practical steps and local contacts for safer planning.',
      icon: <ShieldCheck className="h-5 w-5 text-[#D6B879]" aria-hidden="true" />,
    },
    {
      category: 'Information only',
      index: '05',
      title: 'Information Only',
      description: 'Read or listen to calm, verified guidance without contacting anyone.',
      icon: <BookOpen className="h-5 w-5 text-[#D6B879]" aria-hidden="true" />,
    },
  ];

  const renderHeroHeadline = () => {
    if (language === 'en') {
      return (
        <>
          Your Voice.
          <br />
          Your Strength.
          <br />
          <span className="text-[#D6B879]">Your Safe Space.</span>
        </>
      );
    }
    return t.home.heroTitle;
  };

  return (
    <PageTransition className="bg-[#F4EFF8] dark:bg-[#17121F]">
      {/* First-Visit Language Selector Strip (Non-blocking) */}
      {!languageConfirmed && (
        <section
          aria-label="Language selection"
          className="bg-white dark:bg-[#21192B] border-b border-[#E8DDF1] dark:border-[#A98BCB]/20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#30243C] dark:text-[#F8F5FA]">
                  {t.languagePrompt.heading}
                </h2>
                <p className="text-xs text-[#30243C]/70 dark:text-[#C2B8CB] mt-0.5">
                  {t.languagePrompt.subheading}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { code: 'en' as LanguageCode, label: 'English' },
                    { code: 'am' as LanguageCode, label: 'አማርኛ (Amharic)' },
                    { code: 'om' as LanguageCode, label: 'Afaan Oromoo' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setShowOtherNotice(false);
                      confirmLanguage(item.code);
                    }}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      language === item.code
                        ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] border-[#563477] dark:border-[#A98BCB]'
                        : 'bg-[#F4EFF8] dark:bg-[#2B2036] text-[#30243C] dark:text-[#F8F5FA] border-[#E8DDF1] dark:border-[#A98BCB]/25 hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowOtherNotice((prev) => !prev)}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium border border-[#D6B879] bg-white dark:bg-[#2B2036] text-[#30243C] dark:text-[#F8F5FA] hover:bg-[#F4EFF8] dark:hover:bg-[#3A2C4A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.nav.otherLanguages}
                </button>
              </div>
            </div>
            {showOtherNotice && (
              <p className="mt-3 rounded-xl bg-[#F4EFF8] dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 px-4 py-2.5 text-xs text-[#30243C] dark:text-[#F8F5FA]">
                {t.nav.otherLanguagesNotice}
              </p>
            )}
          </div>
        </section>
      )}

      {/* CINEMATIC EDITORIAL HERO SECTION (N.G.A Film Production Inspired Three-Image Slideshow) */}
      <section className="relative bg-[#30243C] dark:bg-[#17121F] text-white overflow-hidden">
        <CinematicHeroBackdrop slides={HERO_SLIDES} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20 min-h-[540px] lg:min-h-[620px] flex flex-col justify-center">
          <div className="max-w-2xl">
            <FadeInUp delay={0.05}>
              <div className="inline-flex flex-col gap-2">
                <p className="text-xs sm:text-sm font-semibold text-[#D6B879] tracking-[0.14em] uppercase [text-shadow:0_2px_12px_rgba(23,18,31,0.65)]">
                  HER VOICE | ድምጽዋ
                </p>
                <span
                  aria-hidden="true"
                  className="h-[2px] w-16 rounded-full bg-gradient-to-r from-[#A98BCB] via-[#D6B879] to-transparent"
                />
              </div>
            </FadeInUp>

            <FadeInUp delay={0.2}>
              <h1
                className="mt-4 font-extrabold text-white tracking-tight leading-[1.06] [text-shadow:0_4px_24px_rgba(23,18,31,0.55)]"
                style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.1rem)' }}
              >
                {renderHeroHeadline()}
              </h1>
            </FadeInUp>

            <FadeInUp delay={0.4}>
              <p className="mt-6 text-base sm:text-lg text-[#E8DDF1]/95 leading-relaxed max-w-xl [text-shadow:0_2px_14px_rgba(23,18,31,0.5)]">
                {t.home.heroSubtitle}
              </p>
            </FadeInUp>

            <FadeInUp delay={0.6}>
              <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  to="/need-help"
                  className="min-h-[54px] px-8 py-3.5 rounded-2xl bg-[#D6B879] text-[#30243C] text-base font-bold hover:bg-white hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2.5 whitespace-nowrap shadow-[0_14px_30px_-10px_rgba(214,184,121,0.45)]"
                >
                  <span>{t.home.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/find-help"
                  className="min-h-[54px] px-8 py-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/35 text-white text-base font-semibold hover:bg-white hover:text-[#30243C] active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>{t.home.secondaryCta}</span>
                </Link>
              </div>

              <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-7 gap-y-2.5 text-sm text-[#E8DDF1]">
                <Link
                  to="/ask-question"
                  className="inline-flex items-center gap-1.5 font-medium hover:text-[#D6B879] transition-colors"
                >
                  <HelpCircle className="h-4 w-4 text-[#D6B879]" aria-hidden="true" />
                  <span>Ask a Question Anonymously</span>
                </Link>
                {isAuthenticated && (
                  <Link
                    to="/follow-up"
                    className="inline-flex items-center gap-1.5 font-medium hover:text-[#D6B879] transition-colors"
                  >
                    <span>Follow Up With Your Code</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#D6B879]" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </FadeInUp>
          </div>

          {/* Audio Guidance Embedded Harmoniously Inside Lower Hero */}
          <FadeInUp delay={0.8} className="mt-12">
            <AudioGuide
              variant="dark"
              title={t.home.audioTitle}
              transcript="Welcome to Her Voice. Your voice, your strength, your safe space. You can explore trusted support resources, ask an anonymous question, or request help step by step without creating an account. Nothing is shared with any organization unless you explicitly agree."
              durationLabel="0:28"
            />
          </FadeInUp>
        </div>
      </section>

      {/* SECTION 01: EDITORIAL BAND — HOW HER VOICE WORKS */}
      <section className="bg-white dark:bg-[#17121F] border-b border-[#E8DDF1] dark:border-[#A98BCB]/20 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TextReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#E8DDF1] dark:border-[#A98BCB]/20">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF] tracking-wide">
                  01 · Guided Support Flow
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#30243C] dark:text-[#F8F5FA] tracking-tight">
                  {t.home.howItWorksTitle}
                </h2>
                <p className="mt-3 text-base text-[#30243C]/75 dark:text-[#C2B8CB] leading-relaxed">
                  {t.home.howItWorksSubtitle}
                </p>
              </div>
              <Link
                to="/how-it-works"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F4EFF8] dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 text-sm font-semibold text-[#563477] dark:text-[#C5A9DF] hover:bg-[#E8DDF1] dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <span>Read full guide</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </TextReveal>

          <StaggerGrid className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                index: '01',
                title: t.home.step1Title,
                body: t.home.step1Body,
                actionLabel: 'Browse directory',
                actionTo: '/find-help',
              },
              {
                index: '02',
                title: t.home.step2Title,
                body: t.home.step2Body,
                actionLabel: 'Start a request',
                actionTo: '/need-help',
              },
              {
                index: '03',
                title: t.home.step3Title,
                body: t.home.step3Body,
                actionLabel: 'Learn about consent',
                actionTo: '/privacy-safety',
              },
            ].map((step) => (
              <StaggerItem key={step.index} className="flex">
                <div className="w-full rounded-3xl bg-[#F4EFF8]/55 dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-7 sm:p-8 hv-card-shadow-hover hover:-translate-y-1 transition-all flex flex-col justify-between">
                  <div>
                    <p className="text-4xl font-extrabold text-[#563477]/25 dark:text-[#C5A9DF]/35 tabular-nums leading-none">
                      {step.index}
                    </p>
                    <h3 className="mt-4 text-xl font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      {step.title.replace(/^\d+\.\s*/, '')}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                  <Link
                    to={step.actionTo}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#563477] dark:text-[#C5A9DF] hover:text-[#30243C] dark:hover:text-[#F8F5FA] transition-colors"
                  >
                    <span>{step.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 02: DEEP PLUM EDITORIAL BAND — SUPPORT PATHWAYS */}
      <section
        className={`py-16 sm:py-24 text-white ${
          lowBandwidthMode ? 'bg-[#30243C] dark:bg-[#21192B]' : 'hv-dark-editorial'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TextReveal>
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-[#D6B879] tracking-wide">
                02 · Choose Your Own Path
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {t.home.categoriesTitle}
              </h2>
              <p className="mt-3 text-base text-[#E8DDF1]/85 leading-relaxed">
                {t.home.categoriesSubtitle}
              </p>
            </div>
          </TextReveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {supportCategories.map((item) => (
              <StaggerItem key={item.category} className="flex">
                <Link
                  to={`/need-help?type=${encodeURIComponent(item.category)}`}
                  className="w-full group rounded-3xl bg-white/[0.06] dark:bg-[#2B2036]/80 border border-white/15 dark:border-[#A98BCB]/25 p-7 hover:bg-white/[0.11] dark:hover:bg-[#362845] hover:border-[#D6B879]/60 hover:-translate-y-1 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="h-12 w-12 rounded-2xl bg-[#563477] dark:bg-[#3A2A4B] border border-white/15 dark:border-[#A98BCB]/25 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {item.icon}
                      </div>
                      <span className="text-xs font-semibold text-[#D6B879] tabular-nums">
                        {item.index}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-[#D6B879] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#E8DDF1]/85 dark:text-[#C2B8CB] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6B879]">
                    <span>Select support type</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </StaggerItem>
            ))}

            {/* Community Stories Highlight Card */}
            <StaggerItem className="flex">
              <Link
                to="/stories"
                className="w-full group rounded-3xl bg-[#D6B879] text-[#30243C] p-7 hover:bg-white hover:-translate-y-1 transition-all flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#563477]">Shared Reflections · Demo</p>
                  <h3 className="mt-3 text-xl font-extrabold">
                    Read Stories &amp; Advice From Other Girls
                  </h3>
                  <p className="mt-2.5 text-sm text-[#30243C]/85 leading-relaxed">
                    Explore reviewed demonstration stories shared to inspire hope and understanding,
                    or share your own anonymously.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#30243C]">
                  <span>Browse community stories</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 03: BUILT FOR PRIVACY, DIGNITY, AND SHARED-DEVICE REALITIES */}
      <section className="bg-[#F4EFF8] dark:bg-[#21192B] py-16 sm:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <SlideIn direction="left" className="lg:col-span-5 flex">
              <div className="w-full rounded-[2rem] bg-[#30243C] dark:bg-[#2B2036] border border-[#A98BCB]/35 p-3 hv-card-shadow flex items-center overflow-hidden relative">
                <div className="relative w-full h-full min-h-[280px] rounded-[1.5rem] overflow-hidden">
                  <SafeImage
                    src={PRIVACY_EXTERNAL_IMAGE_URL}
                    alt="3D translucent crystal padlock icon symbolizing digital privacy and data protection"
                    fallbackTitle="Built for Privacy, Dignity, and Shared-Device Realities"
                    className="w-full h-full min-h-[280px] object-cover rounded-[1.5rem]"
                  />
                  {/* Subtle purple tonal perimeter vignette balancing image cleanly with #563477 theme */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[1.5rem] ring-1 ring-inset ring-[#A98BCB]/45 bg-gradient-to-t from-[#30243C]/35 via-transparent to-[#563477]/15"
                  />
                </div>
              </div>
            </SlideIn>

            <SlideIn
              direction="right"
              delay={0.12}
              className="lg:col-span-7 flex flex-col justify-center"
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#563477] dark:text-[#C5A9DF] tracking-wide">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>03 · Privacy by Design</span>
              </div>

              <TextReveal delay={0.18}>
                <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#30243C] dark:text-[#F8F5FA] tracking-tight">
                  {t.home.privacyTitle}
                </h2>
              </TextReveal>

              <p className="mt-4 text-base text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed max-w-2xl">
                {t.home.privacyBody}
              </p>

              <StaggerGrid className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm font-medium text-[#30243C] dark:text-[#F8F5FA]">
                <StaggerItem>
                  <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 px-4 py-3.5">
                    Anonymous public guidance &amp; support requests
                  </div>
                </StaggerItem>
                <StaggerItem>
                  <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 px-4 py-3.5">
                    Name &amp; phone always optional
                  </div>
                </StaggerItem>
                <StaggerItem>
                  <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 px-4 py-3.5">
                    Explicit consent before referral
                  </div>
                </StaggerItem>
                <StaggerItem>
                  <div className="rounded-2xl bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 px-4 py-3.5">
                    Search without GPS tracking
                  </div>
                </StaggerItem>
              </StaggerGrid>

              <div className="mt-8">
                <Link
                  to="/privacy-safety"
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold hover:bg-[#30243C] dark:hover:bg-[#C5A9DF] transition-colors inline-flex items-center gap-2"
                >
                  <span>{t.home.privacyLink}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* SECTION 04: QUESTIONS, GUIDANCE, AND SHARED STRENGTH */}
      <section className="bg-white dark:bg-[#17121F] border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 py-16 sm:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-[2rem] bg-[#F4EFF8]/65 dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-6 sm:p-10">
              <SlideIn
                direction="left"
                className="lg:col-span-7 flex flex-col justify-center space-y-4"
              >
                <p className="text-xs font-semibold text-[#563477] dark:text-[#C5A9DF] tracking-wide">
                  04 · Community Solidarity
                </p>
                <TextReveal delay={0.1}>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#30243C] dark:text-[#F8F5FA]">
                    Questions, Guidance, and Shared Strength
                  </h2>
                </TextReveal>
                <p className="text-sm sm:text-base text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed max-w-xl">
                  Whether you want to ask a private question without giving your name or read
                  reviewed stories from other girls, every pathway respects your privacy.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/ask-question"
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] text-sm font-semibold hover:bg-[#30243C] dark:hover:bg-[#C5A9DF] transition-colors inline-flex items-center gap-2"
                  >
                    <span>Ask a Question</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/share-story"
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white dark:bg-[#2B2036] border border-[#A98BCB] dark:border-[#A98BCB]/40 text-[#563477] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#E8DDF1]/50 dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center"
                  >
                    Share a Story
                  </Link>
                </div>
              </SlideIn>

              <SlideIn direction="right" delay={0.12} className="lg:col-span-5 flex">
                <div className="w-full rounded-2xl bg-white dark:bg-[#2B2036] border border-[#A98BCB]/40 dark:border-[#A98BCB]/30 p-2.5 flex items-center overflow-hidden shadow-sm">
                  <div className="relative w-full h-full min-h-[220px] rounded-xl overflow-hidden">
                    <SafeImage
                      src={QUESTIONS_EXTERNAL_IMAGE_URL}
                      alt="Questions, Guidance, and Shared Strength visual"
                      fallbackTitle="Questions, Guidance, and Shared Strength"
                      className="w-full h-full min-h-[220px] object-cover rounded-xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-[#563477]/20"
                    />
                  </div>
                </div>
              </SlideIn>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 05: SAFE YOU-INSPIRED REALISTIC ETHIOPIAN FEMALE PORTRAITS */}
      <CommunityAvatars />

      {/* CLOSING EMERGENCY DISCLAIMER (Immediate Visibility) */}
      <section className="bg-white dark:bg-[#17121F] border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white dark:bg-[#2B2036] border border-[#D6B879] dark:border-[#D6B879]/65 hv-card-shadow p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] text-[#563477] dark:text-[#D6B879] flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#30243C] dark:text-[#F8F5FA]">
                  {t.home.emergencyHeading}
                </h2>
                <p className="mt-1.5 text-sm text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed max-w-3xl">
                  {t.home.emergencyBody}
                </p>
              </div>
            </div>

            <Link
              to="/emergency"
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#30243C] dark:bg-[#D6B879] text-white dark:text-[#17121F] text-sm font-semibold hover:bg-[#563477] dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
            >
              {t.home.emergencyLink}
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
