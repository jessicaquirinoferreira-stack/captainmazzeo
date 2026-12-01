import React, { useState } from 'react';

const LOGO_URL = 'https://i.postimg.cc/4xQQ8rgX/3EB0F28A64DAAF906D58CC-banner-2181-X-721.png';

interface BrandLogoProps {
  compact?: boolean;
  variant?: 'header' | 'footer';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  variant = 'header',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span className="inline-flex items-center whitespace-nowrap shrink-0 select-none">
        <span
          className={`font-serif font-bold tracking-tight text-[#0E0E0E] dark:text-[#F3F2EE] ${
            compact ? 'text-lg' : 'text-xl sm:text-[1.4rem]'
          }`}
        >
          Capitan Mazzeo
        </span>
      </span>
    );
  }

  const sizeClasses = compact
    ? 'h-9 sm:h-10 max-w-[140px]'
    : variant === 'footer'
    ? 'h-14 sm:h-16 max-w-[220px] sm:max-w-[250px]'
    : 'h-11 sm:h-[52px] max-w-[160px] sm:max-w-[200px]';

  return (
    <span className="inline-flex items-center whitespace-nowrap shrink-0 select-none bg-transparent">
      <img
        src={LOGO_URL}
        alt="Capitan Mazzeo"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        width={compact ? 121 : variant === 'footer' ? 194 : 158}
        height={compact ? 40 : variant === 'footer' ? 64 : 52}
        className={`${sizeClasses} w-auto object-contain object-left bg-transparent dark:brightness-110 dark:drop-shadow-[0_0_8px_rgba(243,242,238,0.22)] transition-[filter] duration-200`}
      />
    </span>
  );
};
