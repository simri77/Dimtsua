import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/**
 * Her Voice (ድምጽዋ) official purple brand emblem based directly on the uploaded
 * overlapping three-women silhouette logo, recolored strictly into Deep Purple (#563477),
 * Soft Lavender (#A98BCB / #E8DDF1), Dark Plum (#30243C), and White (#FFFFFF) with zero blue.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const dimension =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
        ? 'h-12 w-12'
        : size === 'xl'
          ? 'h-16 w-16'
          : 'h-10 w-10';

  return (
    <span
      className={`${dimension} rounded-xl overflow-hidden inline-flex items-center justify-center shrink-0 shadow-[0_8px_20px_-8px_rgba(86,52,119,0.55)] ring-1 ring-[#A98BCB]/60 bg-[#563477] ${className}`}
    >
      <svg
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Her Voice (ድምጽዋ) overlapping female silhouettes purple emblem"
        className="h-full w-full"
      >
        <defs>
          <linearGradient
            id="hv-logo-bg"
            x1="12"
            y1="8"
            x2="116"
            y2="122"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#774C9E" />
            <stop offset="48%" stopColor="#563477" />
            <stop offset="100%" stopColor="#30243C" />
          </linearGradient>
          <radialGradient
            id="hv-logo-glow"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(40 30) rotate(45) scale(86)"
          >
            <stop offset="0%" stopColor="#A98BCB" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#563477" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="hv-side-silhouette-left"
            x1="10"
            y1="40"
            x2="52"
            y2="104"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#C9B2DE" />
          </linearGradient>
          <linearGradient
            id="hv-side-silhouette-right"
            x1="82"
            y1="40"
            x2="114"
            y2="100"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F4EFF8" />
            <stop offset="100%" stopColor="#A98BCB" />
          </linearGradient>
          <linearGradient
            id="hv-bottom-arc"
            x1="12"
            y1="108"
            x2="112"
            y2="92"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#A98BCB" />
            <stop offset="50%" stopColor="#E8DDF1" />
            <stop offset="100%" stopColor="#A98BCB" />
          </linearGradient>
        </defs>

        {/* Deep Purple Base Surface (strictly purple, zero blue) */}
        <rect width="128" height="128" rx="28" fill="url(#hv-logo-bg)" />
        <rect width="128" height="128" rx="28" fill="url(#hv-logo-glow)" />

        {/* Subtle tonal lavender backdrop curves mirroring uploaded artwork */}
        <path
          d="M0 0H84C84 36 52 62 0 66V0Z"
          fill="#A98BCB"
          fillOpacity="0.16"
        />
        <path
          d="M128 0V74C98 62 76 34 72 0H128Z"
          fill="#30243C"
          fillOpacity="0.26"
        />

        {/* Overhead Protective Crescent Halo Arc */}
        <path
          d="M23 41C32.5 21.5 47.5 13.5 64 13.5C80.5 13.5 95.5 21.5 105 41C94.5 26.8 80 20.5 64 20.5C48 20.5 33.5 26.8 23 41Z"
          fill="#FFFFFF"
        />

        {/* Left Overlapping Female Profile Silhouette (with bun) */}
        <path
          d="M24 102C25 89 28 80 28 74C24.5 73 19.5 73.5 16.5 72.5C15 71.5 15 69.5 16 68C14.5 66.5 14 65 15.5 63.5C14 62 12.5 60 11 58.8C13.5 56 15.5 53 16 49.5C16.5 45.5 19 42 23 40.5C26.5 39.2 30.2 39.8 33 41.2C35.2 38.8 38.8 38.8 41 41C43.2 43.2 42.8 46.8 40.5 48.8C39.2 52 37.5 55.5 35.5 59.5C34 62.5 34.5 67 36.5 72C39 78 39 87 24 102Z"
          fill="url(#hv-side-silhouette-left)"
        />

        {/* Right Overlapping Female Profile Silhouette */}
        <path
          d="M104 98C97 86 91 77 89 72C88 68.5 89 64.5 91.5 61C89 57.5 88 53 89.5 48.5C91.5 42.8 97 39.5 103 40.5C108.5 41.4 112 45.5 112.5 50.5C113 54 114.5 57.2 117 59.5C115.2 61 113.8 62.5 113 64C114 65.5 113.5 67 112 68.2C113 69.8 112.5 71.8 110.8 72.8C107.8 74 103.5 73.5 100.5 74.2C100.5 80.5 103.5 89 104 98Z"
          fill="url(#hv-side-silhouette-right)"
        />

        {/* Central Woman Portrait (Overlapping Foreground) */}
        {/* Neck & Shoulders */}
        <path
          d="M44 96C50.5 92.5 54 86.5 54 78H74C74 86.5 77.5 92.5 84 96C77.5 94 70.8 93 64 93C57.2 93 50.5 94 44 96Z"
          fill="#FFFFFF"
        />
        {/* Face Shape */}
        <path
          d="M64 33C74.5 33 81.2 41 81.2 52.5C81.2 58.2 79.8 64.5 77.2 69.8C74.2 76 69.5 80 64 80C58.5 80 53.8 76 50.8 69.8C48.2 64.5 46.8 58.2 46.8 52.5C46.8 41 53.5 33 64 33Z"
          fill="#FFFFFF"
        />
        {/* Soft Face Contour Shadow */}
        <path
          d="M52 70.5C55.5 76.2 59.6 78.6 64 78.6C68.4 78.6 72.5 76.2 76 70.5C73 74.2 68.8 76.4 64 76.4C59.2 76.4 55 74.2 52 70.5Z"
          fill="#A98BCB"
          fillOpacity="0.6"
        />
        {/* Hairline / Crown Wave */}
        <path
          d="M46.5 49C47.5 38.5 54.5 31.5 64 31.5C73.5 31.5 80.5 38.5 81.5 49C77.5 41.5 71.8 36.8 64 36.8C56.2 36.8 50.5 41.5 46.5 49Z"
          fill="#563477"
        />
        {/* Gentle Closed Eyes & Brows in Deep Purple */}
        <path
          d="M51 47.5C53.5 45.4 57 45.4 59.8 47.2"
          stroke="#563477"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M68.2 47.2C71 45.4 74.5 45.4 77 47.5"
          stroke="#563477"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M51.5 52.8C54.2 55 57.5 55 60 52.8"
          stroke="#563477"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M68 52.8C70.5 55 73.8 55 76.5 52.8"
          stroke="#563477"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Delicate Nose & Deep Purple Lips */}
        <path
          d="M61.8 60.5C63.2 61.5 64.8 61.5 66.2 60.5"
          stroke="#563477"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M58.5 66C60.5 64.6 62.5 64.8 64 65.5C65.5 64.8 67.5 64.6 69.5 66C67.8 68.8 66 69.8 64 69.8C62 69.8 60.2 68.8 58.5 66Z"
          fill="#563477"
        />

        {/* Unifying Sweeping Lavender Wave Arc Underneath */}
        <path
          d="M12 110C34 94 56 89 76 90.5C94 91.8 106 96.8 115 103.5C102 99 88 96.8 73 96.8C51 96.8 31 101.2 12 110Z"
          fill="url(#hv-bottom-arc)"
        />
      </svg>
    </span>
  );
};
