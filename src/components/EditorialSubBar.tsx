import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Moon, Sun } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import { formatMastheadDate } from '../utils/formatters.ts';
import type { LanguageCode } from '../types/portal.ts';

export const EditorialSubBar: React.FC = () => {
  const { categories, publishedArticles, settings, theme, toggleTheme, language, setLanguage, t } =
    usePortal();
  const location = useLocation();

  const breakingItems = publishedArticles.filter((a) => a.isBreaking);
  const tickerList = breakingItems.length > 0 ? breakingItems : publishedArticles.slice(0, 3);

  return (
    <div className="border-b border-[#E2DFD7] dark:border-[#23262B] bg-[#F1EFEA]/70 dark:bg-[#111317] transition-colors duration-200">
      {/* Utility & Category Ribbon */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DFD7]/70 dark:border-[#23262B]/80">
        <div className="flex items-center gap-3 text-xs text-[#52524E] dark:text-[#A0A3A9]">
          <span className="font-mono tabular-nums">{formatMastheadDate(language)}</span>
          <span aria-hidden="true">·</span>
          <span>{settings.editionLabel}</span>
        </div>

        {/* All 8 Categories Filter Strip */}
        <nav
          aria-label={t.subbar.sectionsAria}
          className="hidden xl:flex items-center gap-5 text-xs font-medium text-[#52524E] dark:text-[#A0A3A9]"
        >
          <Link
            to="/"
            className={`whitespace-nowrap shrink-0 transition-colors ${
              location.pathname === '/'
                ? 'text-[#0E0E0E] dark:text-[#F3F2EE] font-semibold'
                : 'hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]'
            }`}
          >
            {t.subbar.cover}
          </Link>
          {categories.map((cat) => {
            const active = location.pathname === `/categoria/${cat.slug}`;
            return (
              <Link
                key={cat.id}
                to={`/categoria/${cat.slug}`}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#8C1D24] dark:text-[#E05D64] font-semibold'
                    : 'hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
          {/* Full Site Language Selector */}
          <label className="inline-flex items-center gap-1.5 text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors whitespace-nowrap shrink-0">
            <Globe className="w-3.5 h-3.5 text-[#8C1D24] dark:text-[#E05D64]" aria-hidden="true" />
            <span className="sr-only">{t.header.languageLabel}</span>
            <select
              aria-label={t.header.languageLabel}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent border border-[#E2DFD7] dark:border-[#23262B] px-2 py-1 text-xs font-medium text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE] cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option
                  key={opt.code}
                  value={opt.code}
                  className="bg-[#F8F7F4] text-[#0E0E0E] dark:bg-[#141619] dark:text-[#F3F2EE]"
                >
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <span className="text-[#E2DFD7] dark:text-[#23262B]" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.subbar.enableLight : t.subbar.enableDark}
            className="inline-flex items-center gap-1.5 text-[#52524E] dark:text-[#A0A3A9] hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.subbar.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.subbar.darkMode}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Breaking News Ticker */}
      {settings.breakingTickerEnabled && tickerList.length > 0 && (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center gap-4 overflow-hidden">
          <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#8C1D24] dark:text-[#E05D64] whitespace-nowrap shrink-0">
            {t.subbar.urgent}
          </span>
          <span className="h-3.5 w-px bg-[#E2DFD7] dark:bg-[#23262B] shrink-0" aria-hidden="true" />
          <div className="relative flex-1 overflow-hidden">
            <div className="ticker-track items-center gap-8">
              {[...tickerList, ...tickerList].map((item, idx) => (
                <Link
                  key={`${item.id}-${idx}`}
                  to={`/artigo/${item.slug}`}
                  className="inline-flex items-center gap-3 text-xs text-[#232321] dark:text-[#D9D7D0] hover:text-[#8C1D24] dark:hover:text-[#E05D64] transition-colors whitespace-nowrap"
                >
                  <span className="font-semibold text-[#52524E] dark:text-[#A0A3A9]">
                    {item.categoryName}
                  </span>
                  <span>{item.title}</span>
                  <span className="text-[#A0A3A9] dark:text-[#52524E]" aria-hidden="true">
                    /
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
