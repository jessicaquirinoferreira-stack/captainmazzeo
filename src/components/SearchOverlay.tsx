import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { formatEditorialDate } from '../utils/formatters.ts';

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen, publishedArticles, categories, language, t } = usePortal();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQueryText('');
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return publishedArticles.slice(0, 6);
    return publishedArticles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.categoryName.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q)
    );
  }, [queryText, publishedArticles]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.search.dialogAria}
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#F8F7F4] dark:bg-[#141619] border border-[#E2DFD7] dark:border-[#2C3038] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E2DFD7] dark:border-[#23262B]">
          <Search className="w-4 h-4 text-[#52524E] dark:text-[#A0A3A9] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.search.placeholder}
            className="flex-1 bg-transparent text-sm text-[#0E0E0E] dark:text-[#F3F2EE] placeholder:text-[#8E8D88] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={t.search.closeAria}
            className="p-1.5 text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Categories */}
        <div className="px-5 py-3 border-b border-[#E2DFD7] dark:border-[#23262B] flex items-center gap-4 overflow-x-auto text-xs text-[#52524E] dark:text-[#A0A3A9]">
          <span className="font-semibold shrink-0">{t.search.sectionsLabel}</span>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categoria/${cat.slug}`}
              onClick={() => setSearchOpen(false)}
              className="whitespace-nowrap shrink-0 hover:text-[#8C1D24] dark:hover:text-[#E05D64]"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#52524E] dark:text-[#A0A3A9]">
              {t.search.noResultsPrefix} &ldquo;{queryText}&rdquo;.
            </div>
          ) : (
            results.map((item) => (
              <Link
                key={item.id}
                to={`/artigo/${item.slug}`}
                onClick={() => setSearchOpen(false)}
                className="block px-5 py-4 hover:bg-white dark:hover:bg-[#1A1D22] transition-colors"
              >
                <div className="flex items-center gap-2 text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-1">
                  <span className="font-semibold text-[#8C1D24] dark:text-[#E05D64]">
                    {item.categoryName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatEditorialDate(item.publishedAt, language)}
                  </span>
                </div>
                <p className="font-serif text-base font-medium text-[#0E0E0E] dark:text-[#F3F2EE]">
                  {item.title}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
