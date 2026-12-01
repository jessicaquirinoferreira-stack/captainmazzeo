import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Menu, Search, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { usePortal } from '../context/PortalContext.tsx';
import { LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import { formatMastheadDate } from '../utils/formatters.ts';
import type { LanguageCode } from '../types/portal.ts';

const TOP_CATEGORY_SLUGS = ['politica', 'economia', 'mundo', 'tecnologia', 'opiniao'];

export const Header: React.FC = () => {
  const { setSearchOpen, categories, language, setLanguage, t } = usePortal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const topNavLinks = useMemo(() => {
    return TOP_CATEGORY_SLUGS.map((slug) => {
      const found = categories.find((c) => c.slug === slug);
      return {
        label: found?.name || slug,
        to: `/categoria/${slug}`,
      };
    });
  }, [categories]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD7] dark:border-[#23262B] bg-[#F8F7F4]/95 dark:bg-[#0B0C0E]/95 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D24] whitespace-nowrap shrink-0 flex items-center"
          aria-label={t.header.homeAria}
        >
          <BrandLogo variant="header" />
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label={t.header.mainNavAria}
          className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium text-[#52524E] dark:text-[#A0A3A9]"
        >
          {topNavLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  active
                    ? 'text-[#0E0E0E] dark:text-[#F3F2EE] border-[#8C1D24] dark:border-[#E05D64]'
                    : 'border-transparent hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] hover:border-[#0E0E0E]/30 dark:hover:border-[#F3F2EE]/30'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.header.search}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? t.header.closeMenu : t.header.openMenu}
            className="lg:hidden p-2.5 text-[#0E0E0E] dark:text-[#F3F2EE] border border-[#E2DFD7] dark:border-[#23262B] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E2DFD7] dark:border-[#23262B] bg-[#F8F7F4] dark:bg-[#0B0C0E] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categoria/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-[#0E0E0E] dark:text-[#F3F2EE] border border-[#E2DFD7] dark:border-[#23262B] hover:border-[#8C1D24] dark:hover:border-[#E05D64] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2DFD7] dark:border-[#23262B] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9]">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <select
                aria-label={t.header.languageLabel}
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-white dark:bg-[#141619] border border-[#E2DFD7] dark:border-[#23262B] px-2.5 py-1.5 text-xs font-medium text-[#0E0E0E] dark:text-[#F3F2EE] focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-semibold text-[#8C1D24] dark:text-[#E05D64]"
            >
              {t.header.adminPanel}
            </Link>
            <span className="font-mono text-[11px] text-[#52524E] dark:text-[#A0A3A9] tabular-nums">
              {formatMastheadDate(language)}
            </span>
          </div>
        </div>
      )}
    </header>
  );
};
