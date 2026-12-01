import React, { useState } from 'react';
import { sanitizeImageUrl } from '../utils/formatters.ts';

interface ArticleImageProps {
  src?: string;
  alt: string;
  categoryName?: string;
  className?: string;
  aspectClass?: string;
}

export const ArticleImage: React.FC<ArticleImageProps> = ({
  src,
  alt,
  categoryName = 'Capitan Mazzeo',
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-[#EAE7DF] dark:bg-[#17191D] border border-[#E2DFD7] dark:border-[#23262B] flex flex-col justify-between p-5 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8C1D24] dark:text-[#E05D64]">
          {categoryName}
        </span>
        <p className="font-serif text-base text-[#52524E] dark:text-[#A0A3A9] line-clamp-2">
          {alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#EAE7DF] dark:bg-[#17191D] ${className}`}>
      <img
        src={safeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
    </div>
  );
};
