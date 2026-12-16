import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { ScrollReveal, StaggerGrid, StaggerItem, TextReveal } from './MotionPrimitives';
import { useAppState } from '../context/AppStateContext';

interface EthiopianPortraitSpec {
  id: string;
  src: string;
  alt: string;
  ring: string;
  sizeClass: string;
  offsetClass: string;
}

const ETHIOPIAN_PORTRAITS: EthiopianPortraitSpec[] = [
  {
    id: 'portrait-student',
    src: '/src/assets/images/ethiopian_portrait_young_student_1796469999496.jpg',
    alt: 'Portrait of a young Ethiopian woman smiling warmly in soft daylight',
    ring: 'ring-[#A98BCB]/75',
    sizeClass: 'h-20 w-20 sm:h-24 sm:w-24',
    offsetClass: 'sm:translate-y-2',
  },
  {
    id: 'portrait-netela',
    src: '/src/assets/images/ethiopian_portrait_mother_netela_1796469998885.jpg',
    alt: 'Portrait of an Ethiopian woman wearing a traditional white netela shawl with purple border',
    ring: 'ring-[#D6B879]/85',
    sizeClass: 'h-24 w-24 sm:h-28 sm:w-28',
    offsetClass: 'sm:-translate-y-3',
  },
  {
    id: 'portrait-elder',
    src: '/src/assets/images/ethiopian_portrait_elder_counselor_1796469999226.jpg',
    alt: 'Portrait of a kind Ethiopian elder woman in a deep plum headscarf',
    ring: 'ring-[#563477]/55 dark:ring-[#A98BCB]/75',
    sizeClass: 'h-20 w-20 sm:h-24 sm:w-24',
    offsetClass: 'sm:translate-y-1',
  },
  {
    id: 'portrait-rural',
    src: '/src/assets/images/ethiopian_portrait_rural_sister_1796469998539.jpg',
    alt: 'Portrait of an Ethiopian woman from a rural community wearing traditional dress and woven headwrap',
    ring: 'ring-[#D6B879]/90',
    sizeClass: 'h-24 w-24 sm:h-[116px] sm:w-[116px]',
    offsetClass: 'sm:-translate-y-4',
  },
  {
    id: 'portrait-teen',
    src: '/src/assets/images/ethiopian_portrait_teen_afro_1796469999603.jpg',
    alt: 'Portrait of a young Ethiopian girl with natural curls wearing a deep purple blouse',
    ring: 'ring-[#A98BCB]/80',
    sizeClass: 'h-24 w-24 sm:h-28 sm:w-28',
    offsetClass: 'sm:translate-y-2',
  },
  {
    id: 'portrait-worker',
    src: '/src/assets/images/ethiopian_portrait_community_worker_1796469999549.jpg',
    alt: 'Portrait of a welcoming Ethiopian woman in a mauve cardigan smiling warmly',
    ring: 'ring-[#563477]/55 dark:ring-[#C5A9DF]/75',
    sizeClass: 'h-20 w-20 sm:h-24 sm:w-24',
    offsetClass: 'sm:-translate-y-2',
  },
];

const PortraitCircle: React.FC<{ spec: EthiopianPortraitSpec }> = ({ spec }) => {
  const { lowBandwidthMode } = useAppState();
  const [failed, setFailed] = useState(false);

  return (
    <motion.div
      whileHover={lowBandwidthMode ? undefined : { y: -6, scale: 1.06 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`${spec.sizeClass} rounded-full overflow-hidden ring-4 ${spec.ring} shadow-[0_14px_32px_-12px_rgba(86,52,119,0.38)] dark:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.65)] bg-[#E8DDF1] dark:bg-[#2B2036] shrink-0 flex items-center justify-center`}
    >
      {failed || lowBandwidthMode ? (
        <HeartHandshake
          className="h-7 w-7 text-[#563477] dark:text-[#C5A9DF]"
          aria-label={spec.alt}
        />
      ) : (
        <img
          src={spec.src}
          alt={spec.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      )}
    </motion.div>
  );
};

export const CommunityAvatars: React.FC = () => {
  return (
    <section
      aria-label="Community solidarity and support"
      className="bg-[#F4EFF8] dark:bg-[#21192B] border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 py-16 sm:py-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs sm:text-sm font-semibold text-[#563477] dark:text-[#C5A9DF] tracking-wide">
              05 · Solidarity &amp; Safe Community
            </p>
            <TextReveal delay={0.1}>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold text-[#30243C] dark:text-[#F8F5FA] tracking-tight">
                You Are Not Alone. Support Is Here Across Ethiopia.
              </h2>
            </TextReveal>
            <p className="mt-4 text-base sm:text-lg text-[#30243C]/80 dark:text-[#C2B8CB] leading-relaxed">
              Every girl and woman deserves compassion, privacy, and trusted help without fear or
              judgment—at her own pace.
            </p>
          </div>
        </ScrollReveal>

        {/* Safe YOU-inspired Circular Ethiopian Female Portrait Showcase */}
        <StaggerGrid
          staggerDelay={0.18}
          className="mt-12 sm:mt-14 flex flex-wrap items-center justify-center gap-4 sm:gap-6 lg:gap-7 max-w-5xl mx-auto"
        >
          {ETHIOPIAN_PORTRAITS.map((spec) => (
            <StaggerItem key={spec.id} className={spec.offsetClass}>
              <PortraitCircle spec={spec} />
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Clear Ethical Disclosure + Support Actions */}
        <ScrollReveal delay={0.2}>
          <div className="mt-12 max-w-2xl mx-auto text-center space-y-6">
            <p className="inline-flex items-start sm:items-center justify-center gap-2 text-xs sm:text-sm text-[#30243C]/75 dark:text-[#C2B8CB] leading-relaxed">
              <ShieldCheck
                className="h-4 w-4 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <span>
                Representative portraits only — these images symbolize community solidarity across
                Ethiopia and do not depict actual platform members or survivors.
              </span>
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/need-help"
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#563477] dark:bg-[#D6B879] text-white dark:text-[#17121F] text-sm font-bold hover:bg-[#30243C] dark:hover:bg-white transition-colors inline-flex items-center gap-2 shadow-sm"
              >
                <span>Request Support Safely</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/ask-question"
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-white dark:bg-[#2B2036] border border-[#A98BCB] dark:border-[#A98BCB]/35 text-[#563477] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#E8DDF1]/60 dark:hover:bg-[#3A2C4A] transition-colors inline-flex items-center gap-2"
              >
                <span>Ask a Question Anonymously</span>
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
