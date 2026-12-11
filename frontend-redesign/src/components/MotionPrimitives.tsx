import React, { useEffect, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useAppState } from '../context/AppStateContext';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Standard duration (2000ms) for all major scroll reveals, section transitions,
 * headline/text entrances, card staggers, and hero choreography.
 */
export const MAJOR_MOTION_DURATION = 2;

export const ScrollProgressBar: React.FC = () => {
  const { lowBandwidthMode } = useAppState();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (lowBandwidthMode) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-gradient-to-r from-[#563477] via-[#A98BCB] to-[#D6B879] pointer-events-none"
    />
  );
};

export const FadeInUp: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MAJOR_MOTION_DURATION, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const TextReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: MAJOR_MOTION_DURATION, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const ScrollReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: MAJOR_MOTION_DURATION, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const SlideIn: React.FC<{
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up';
  delay?: number;
  className?: string;
}> = ({ children, direction = 'up', delay = 0, className = '' }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode) {
    return <div className={className}>{children}</div>;
  }

  const initialX = direction === 'left' ? -40 : direction === 'right' ? 40 : 0;
  const initialY = direction === 'up' ? 32 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: initialX, y: initialY }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: MAJOR_MOTION_DURATION, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}> = ({ children, className = '', staggerDelay = 0.2 }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 28, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: MAJOR_MOTION_DURATION, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export interface HeroSlideMotion {
  scale: [number, number, number];
  x: [string, string, string];
  y: [string, string, string];
}

export interface HeroSlide {
  src: string;
  alt: string;
  objectPosition?: string;
  motionPreset?: HeroSlideMotion;
  desktopOverlayGradient?: string;
  mobileOverlayGradient?: string;
}

const DEFAULT_KEN_BURNS_PRESETS: HeroSlideMotion[] = [
  {
    scale: [1.03, 1.15, 1.07],
    x: ['1.6%', '-2.2%', '0.4%'],
    y: ['1.0%', '-1.4%', '0.3%'],
  },
  {
    scale: [1.14, 1.03, 1.09],
    x: ['-2.2%', '2.0%', '-0.5%'],
    y: ['-0.8%', '1.2%', '-0.4%'],
  },
  {
    scale: [1.04, 1.16, 1.06],
    x: ['-1.4%', '2.2%', '-0.4%'],
    y: ['1.4%', '-1.4%', '0.2%'],
  },
];

const SLIDE_DISPLAY_MS = 7200;
const CROSSFADE_DURATION_SEC = 1.8;

/**
 * N.G.A Film Production-inspired continuous cinematic hero visual layer:
 * - Stacked multi-image crossfade (zero unmount flicker / zero blank frames)
 * - Slow Ken Burns zoom-in/zoom-out + horizontal & vertical camera movement
 * - Scroll-driven layered parallax depth
 * - Adaptive per-image Deep Purple (#563477) & Dark Plum (#30243C) scrims
 * - Preloading, error fallback, Low-Bandwidth single-frame mode, and reduced-motion pause
 */
export const CinematicHeroBackdrop: React.FC<{
  slides?: HeroSlide[];
}> = ({ slides = [] }) => {
  const { lowBandwidthMode } = useAppState();
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(prefersReducedMotion || lowBandwidthMode);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, boolean>>({});
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const { scrollY } = useScroll();
  const backdropParallaxY = useTransform(scrollY, [0, 800], [0, 90]);
  const backdropParallaxScale = useTransform(scrollY, [0, 800], [1.01, 1.08]);
  const glowLayerY = useTransform(scrollY, [0, 800], [0, -36]);

  // Keep only non-failed slides; in low-bandwidth mode stick to the first image cleanly
  const validSlides = slides.filter((s) => Boolean(s.src) && !failedSrcs[s.src]);
  const visibleSlides = lowBandwidthMode ? validSlides.slice(0, 1) : validSlides;
  const safeActiveIndex = visibleSlides.length > 0 ? currentIndex % visibleSlides.length : 0;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  const preloadedUrlsRef = React.useRef<Set<string>>(new Set());

  // Preload subsequent hero slides cleanly in normal mode for seamless crossfades
  useEffect(() => {
    if (lowBandwidthMode || slides.length <= 1) {
      return;
    }
    let cancelled = false;
    slides.forEach((slide, idx) => {
      if (!slide.src || preloadedUrlsRef.current.has(slide.src)) return;
      preloadedUrlsRef.current.add(slide.src);
      const preloader = new window.Image();
      preloader.referrerPolicy = 'no-referrer';
      if (idx === 0) {
        preloader.fetchPriority = 'high';
      }
      preloader.onload = () => {
        if (!cancelled) {
          setLoadedSrcs((prev) => ({ ...prev, [slide.src]: true }));
        }
      };
      preloader.onerror = () => {
        if (!cancelled) {
          setFailedSrcs((prev) => ({ ...prev, [slide.src]: true }));
        }
      };
      preloader.src = slide.src;
    });
    return () => {
      cancelled = true;
    };
  }, [slides, lowBandwidthMode]);

  // Automatic seamless slideshow timer (6-8s per image, 1.8s crossfade)
  useEffect(() => {
    if (shouldReduceMotion || visibleSlides.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % visibleSlides.length);
    }, SLIDE_DISPLAY_MS);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, visibleSlides.length]);

  const activeSlide = visibleSlides.length > 0 ? visibleSlides[safeActiveIndex] : null;
  const activeOverlayGradient = isMobileViewport
    ? activeSlide?.mobileOverlayGradient ||
      'linear-gradient(180deg, rgba(48, 36, 60, 0.56) 0%, rgba(48, 36, 60, 0.82) 52%, rgba(29, 21, 40, 0.95) 100%)'
    : activeSlide?.desktopOverlayGradient ||
      'linear-gradient(96deg, rgba(29, 21, 40, 0.92) 0%, rgba(48, 36, 60, 0.80) 38%, rgba(86, 52, 119, 0.38) 68%, rgba(48, 36, 60, 0.22) 100%)';

  return (
    <div className="absolute inset-0 overflow-hidden select-none bg-[#30243C] dark:bg-[#17121F]">
      <div className="absolute inset-0" aria-hidden="true">
        {/* Layer 1: Scroll-driven Parallax Stage */}
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { y: backdropParallaxY, scale: backdropParallaxScale }
          }
          className="absolute inset-[-5%] will-change-transform"
        >
          {visibleSlides.length > 0 ? (
            visibleSlides.map((slide, idx) => {
              const isActive = idx === safeActiveIndex;
              const preset =
                slide.motionPreset ||
                DEFAULT_KEN_BURNS_PRESETS[idx % DEFAULT_KEN_BURNS_PRESETS.length];

              return (
                <motion.div
                  key={slide.src}
                  initial={false}
                  animate={{ opacity: isActive ? 1 : 0 }}
                  transition={{
                    opacity: {
                      duration: shouldReduceMotion ? 0.35 : CROSSFADE_DURATION_SEC,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }}
                  style={{ zIndex: isActive ? 2 : 1 }}
                  className="absolute inset-0 pointer-events-none"
                >
                  {/* Continuous Ken Burns Zoom & Dual-Axis Pan */}
                  <motion.div
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : {
                            scale: preset.scale,
                            x: preset.x,
                            y: preset.y,
                          }
                    }
                    transition={
                      shouldReduceMotion
                        ? undefined
                        : {
                            duration: 20,
                            repeat: Infinity,
                            repeatType: 'mirror',
                            ease: 'easeInOut',
                          }
                    }
                    className="w-full h-full will-change-transform"
                  >
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      loading={idx === 0 ? 'eager' : 'eager'}
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : 'low'}
                      referrerPolicy="no-referrer"
                      onLoad={() =>
                        setLoadedSrcs((prev) => ({ ...prev, [slide.src]: true }))
                      }
                      onError={() =>
                        setFailedSrcs((prev) => ({ ...prev, [slide.src]: true }))
                      }
                      className={`w-full h-full object-cover ${
                        slide.objectPosition || 'object-[60%_24%]'
                      }`}
                    />
                  </motion.div>
                </motion.div>
              );
            })
          ) : (
            /* Fallback purple gradient surface only if all external images fail or offline */
            <div
              className="w-full h-full"
              style={{
                background:
                  'radial-gradient(62% 72% at 78% 36%, rgba(169,139,203,0.42) 0%, rgba(86,52,119,0.88) 48%, rgba(48,36,60,1) 100%)',
              }}
            />
          )}
        </motion.div>

        {/* Layer 2: Soft Purple & Lavender Brand Wash harmonizing photography with #563477 identity */}
        <div
          className="absolute inset-0 z-[3] pointer-events-none mix-blend-soft-light opacity-45"
          style={{
            background:
              'linear-gradient(125deg, rgba(86,52,119,0.75) 0%, rgba(169,139,203,0.35) 55%, rgba(48,36,60,0.45) 100%)',
          }}
        />

        {/* Layer 3: Adaptive Per-Image Contrast Scrim (protects white headline without darkening people) */}
        <motion.div
          animate={{ background: activeOverlayGradient }}
          transition={{ duration: CROSSFADE_DURATION_SEC, ease: 'easeInOut' }}
          className="absolute inset-0 z-[4] pointer-events-none"
        />

        {/* Layer 4: Counter-parallax Ambient Lavender Cinematic Depth Glow */}
        {!shouldReduceMotion && (
          <motion.div
            style={{ y: glowLayerY }}
            animate={{
              opacity: [0.32, 0.56, 0.36],
              scale: [1, 1.08, 1.02],
              x: ['-1.5%', '1.8%', '-1%'],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            }}
            className="absolute inset-0 z-[5] pointer-events-none will-change-transform"
          >
            <div
              className="absolute -top-24 right-[-6%] w-[520px] h-[520px] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(169,139,203,0.34) 0%, rgba(86,52,119,0) 70%)',
              }}
            />
            <div
              className="absolute bottom-[-16%] left-[12%] w-[420px] h-[420px] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(86,52,119,0.38) 0%, rgba(48,36,60,0) 70%)',
              }}
            />
          </motion.div>
        )}
      </div>

      {/* Coordinated subtle slide navigation dots & timing bar */}
      {visibleSlides.length > 1 && (
        <div
          className="absolute bottom-6 right-6 z-20 hidden sm:flex items-center gap-3 rounded-full bg-[#30243C]/65 backdrop-blur-md border border-white/15 px-3.5 py-2"
          aria-label="Hero slideshow controls"
        >
          <span className="text-[11px] font-semibold tracking-wider text-[#E8DDF1]/90 tabular-nums">
            0{safeActiveIndex + 1} / 0{visibleSlides.length}
          </span>
          <div className="flex items-center gap-1.5">
            {visibleSlides.map((slide, idx) => {
              const isSelected = idx === safeActiveIndex;
              return (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Show hero photograph ${idx + 1} of ${visibleSlides.length}`}
                  aria-pressed={isSelected}
                  className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-500 cursor-pointer ${
                    isSelected
                      ? 'w-8 bg-white/30'
                      : 'w-2.5 bg-white/35 hover:bg-white/65'
                  }`}
                >
                  {isSelected && !shouldReduceMotion && (
                    <motion.span
                      key={`progress-${safeActiveIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: SLIDE_DISPLAY_MS / 1000, ease: 'linear' }}
                      style={{ transformOrigin: '0% 50%' }}
                      className="absolute inset-0 bg-[#A98BCB] rounded-full"
                    />
                  )}
                  {isSelected && shouldReduceMotion && (
                    <span className="absolute inset-0 bg-[#A98BCB] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const ParallaxHeroImage: React.FC<{
  src: string;
  alt?: string;
}> = ({ src, alt = '' }) => {
  return (
    <CinematicHeroBackdrop
      slides={[{ src, alt, objectPosition: 'object-right' }]}
    />
  );
};

export const PageTransition: React.FC<{
  children: React.ReactNode;
  className?: string;
  instant?: boolean;
}> = ({ children, className = '', instant = false }) => {
  const { lowBandwidthMode } = useAppState();
  if (lowBandwidthMode || instant) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
