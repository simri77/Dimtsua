import React, { useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppState } from '../context/AppStateContext';
import { MAJOR_MOTION_DURATION } from './MotionPrimitives';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  animateReveal?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
  animateReveal = true,
}) => {
  const { lowBandwidthMode } = useAppState();
  const [hasError, setHasError] = useState(false);

  if (hasError || lowBandwidthMode) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4EFF8] via-[#E8DDF1] to-[#F4EFF8] dark:from-[#21192B] dark:via-[#2B2036] dark:to-[#21192B] text-[#563477] dark:text-[#C5A9DF] p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <HeartHandshake className="h-10 w-10 mb-3" aria-hidden="true" />
        {fallbackTitle && (
          <p className="text-sm font-medium text-[#30243C] dark:text-[#F8F5FA]">
            {fallbackTitle}
          </p>
        )}
        {lowBandwidthMode && (
          <p className="text-xs text-[#563477]/80 dark:text-[#C2B8CB] mt-1">
            Image hidden in Low-Bandwidth Mode
          </p>
        )}
      </div>
    );
  }

  if (!animateReveal) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  return (
    <motion.img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      initial={{ opacity: 0, scale: 1.09 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: MAJOR_MOTION_DURATION, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    />
  );
};
