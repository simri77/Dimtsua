import React from 'react';
import { FadeInUp } from './MotionPrimitives';
import { useAppState } from '../context/AppStateContext';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  backLink?: React.ReactNode;
  instant?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  action,
  backLink,
  instant = false,
}) => {
  const { lowBandwidthMode } = useAppState();

  const headerInner = (
    <>
      {backLink && <div className="mb-4">{backLink}</div>}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          {eyebrow && (
            <p className="text-xs sm:text-sm font-semibold text-[#D6B879] tracking-wide mb-2.5">
              {eyebrow}
            </p>
          )}
          <h1
            className="font-bold text-white tracking-tight leading-[1.12]"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            {title}
          </h1>
          <p className="mt-3 text-base text-[#E8DDF1]/90 dark:text-[#C2B8CB] leading-relaxed">
            {description}
          </p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </>
  );

  return (
    <section
      className={`border-b border-[#563477]/40 dark:border-[#A98BCB]/20 text-white transition-colors duration-200 ${
        lowBandwidthMode ? 'bg-[#30243C] dark:bg-[#17121F]' : 'hv-dark-editorial'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {instant ? headerInner : <FadeInUp>{headerInner}</FadeInUp>}
      </div>
    </section>
  );
};
