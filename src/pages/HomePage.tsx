import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { ArticleImage } from '../components/ArticleImage.tsx';
import { Sidebar } from '../components/Sidebar.tsx';
import { SocialFeedWidget } from '../components/SocialFeedWidget.tsx';
import { formatEditorialDate } from '../utils/formatters.ts';

export const HomePage: React.FC = () => {
  const { publishedArticles, categories, loading, language, t } = usePortal();

  const { leadStory, dispatchColumn, secondaryGrid, feedStories, opinionStories } = useMemo(() => {
    const hero = publishedArticles.find((a) => a.featured) || publishedArticles[0];
    const remaining = publishedArticles.filter((a) => a.id !== hero?.id);
    const dispatches = remaining.slice(0, 3);
    const secondary = remaining.slice(3, 6);
    const rest = remaining.slice(6);
    const opinions = publishedArticles.filter((a) => a.categorySlug === 'opiniao').slice(0, 3);
    return {
      leadStory: hero,
      dispatchColumn: dispatches,
      secondaryGrid: secondary,
      feedStories: rest,
      opinionStories: opinions,
    };
  }, [publishedArticles]);

  if (loading && publishedArticles.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-[460px] bg-[#EAE7DF] dark:bg-[#141619] animate-pulse" />
          <div className="lg:col-span-4 space-y-4">
            <div className="h-32 bg-[#EAE7DF] dark:bg-[#141619] animate-pulse" />
            <div className="h-32 bg-[#EAE7DF] dark:bg-[#141619] animate-pulse" />
            <div className="h-32 bg-[#EAE7DF] dark:bg-[#141619] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-8 sm:py-12">
      {/* Tier 1: Lead Hero Story + Dispatch Column */}
      {leadStory && (
        <section aria-label={t.home.leadAria} className="pb-12 border-b border-[#0E0E0E] dark:border-[#2C3038]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* 8-Column Dominant Hero */}
            <article className="lg:col-span-8 flex flex-col justify-between">
              <Link to={`/artigo/${leadStory.slug}`} className="group block">
                <ArticleImage
                  src={leadStory.coverImage}
                  alt={leadStory.title}
                  categoryName={leadStory.categoryName}
                  aspectClass="aspect-[16/9]"
                  className="mb-6"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9] mb-3">
                  <span className="font-semibold uppercase tracking-[0.1em] text-[#8C1D24] dark:text-[#E05D64]">
                    {leadStory.categoryName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatEditorialDate(leadStory.publishedAt, language)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {leadStory.readingTime} {t.home.minRead}
                  </span>
                </div>
                <h1 className="font-serif text-[clamp(1.85rem,3.4vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-4">
                  {leadStory.title}
                </h1>
                <p className="text-base sm:text-lg text-[#52524E] dark:text-[#A0A3A9] leading-relaxed max-w-3xl mb-5">
                  {leadStory.subtitle}
                </p>
              </Link>
              <div className="flex items-center justify-between pt-4 border-t border-[#E2DFD7] dark:border-[#23262B] text-xs text-[#52524E] dark:text-[#A0A3A9]">
                <span>
                  {t.home.by}{' '}
                  <strong className="font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                    {leadStory.authorName}
                  </strong>
                  {leadStory.authorRole ? ` · ${leadStory.authorRole}` : ''}
                </span>
                <Link
                  to={`/artigo/${leadStory.slug}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] hover:text-[#8C1D24] dark:hover:text-[#E05D64] transition-colors"
                >
                  <span>{t.home.readStory}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* 4-Column Dispatch Rail */}
            <div className="lg:col-span-4 lg:border-l lg:border-[#E2DFD7] lg:dark:border-[#23262B] lg:pl-8 flex flex-col justify-between">
              <div>
                <div className="pb-3 mb-5 border-b border-[#0E0E0E] dark:border-[#F3F2EE] flex items-baseline justify-between">
                  <h2 className="font-serif text-base font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                    {t.home.dailyHighlights}
                  </h2>
                  <span className="font-mono text-[11px] text-[#52524E] dark:text-[#A0A3A9] tabular-nums">
                    {t.home.updated}
                  </span>
                </div>

                <div className="divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                  {dispatchColumn.map((item) => (
                    <article key={item.id} className="py-5 first:pt-0 last:pb-0">
                      <Link to={`/artigo/${item.slug}`} className="group block">
                        <div className="flex items-center gap-2 text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-2">
                          <span className="font-semibold uppercase tracking-[0.08em] text-[#8C1D24] dark:text-[#E05D64]">
                            {item.categoryName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {item.readingTime} {t.home.minShort}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-semibold leading-snug text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-2">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#52524E] dark:text-[#A0A3A9] leading-relaxed line-clamp-2">
                          {item.excerpt}
                        </p>
                      </Link>
                    </article>
                  ))}
                </div>
              </div>

              {/* Mobile / Tablet Quick Category Index */}
              <div className="mt-8 pt-5 border-t border-[#E2DFD7] dark:border-[#23262B] xl:hidden">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52524E] dark:text-[#A0A3A9] mb-3">
                  {t.home.exploreSections}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/categoria/${cat.slug}`}
                      className="font-medium text-[#0E0E0E] dark:text-[#F3F2EE] hover:text-[#8C1D24] dark:hover:text-[#E05D64] underline underline-offset-4"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tier 2: Secondary Photographic Features Grid */}
      {secondaryGrid.length > 0 && (
        <section aria-label={t.home.featuredStoriesAria} className="py-12 border-b border-[#E2DFD7] dark:border-[#23262B]">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-serif text-2xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
              {t.home.internationalMarkets}
            </h2>
            <Link
              to="/categoria/mundo"
              className="text-xs font-semibold text-[#8C1D24] dark:text-[#E05D64] hover:underline underline-offset-4"
            >
              {t.home.seeAllAnalyses}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {secondaryGrid.map((item) => (
              <article key={item.id} className="group flex flex-col">
                <Link to={`/artigo/${item.slug}`} className="block">
                  <ArticleImage
                    src={item.coverImage}
                    alt={item.title}
                    categoryName={item.categoryName}
                    aspectClass="aspect-[4/3]"
                    className="mb-4"
                  />
                  <div className="flex items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9] mb-2">
                    <span className="font-semibold uppercase tracking-[0.08em] text-[#8C1D24] dark:text-[#E05D64]">
                      {item.categoryName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatEditorialDate(item.publishedAt, language)}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold leading-snug text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed line-clamp-3 mb-3">
                    {item.excerpt}
                  </p>
                  <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
                    {t.home.by} {item.authorName} · {item.readingTime} {t.home.minShort}
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Tier 3: Main Editorial Stream + Intelligent Sidebar */}
      <section aria-label={t.home.sectionsColumnsAria} className="pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-8 space-y-12">
            {/* Archive / Brasil & Cadernos */}
            <div>
              <div className="pb-3 mb-6 border-b border-[#0E0E0E] dark:border-[#F3F2EE] flex items-baseline justify-between">
                <h2 className="font-serif text-xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                  {t.home.brazilCultureSports}
                </h2>
                <span className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
                  {t.home.latestEditions}
                </span>
              </div>

              <div className="divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                {(feedStories.length > 0 ? feedStories : publishedArticles.slice(0, 4)).map((item) => (
                  <article key={item.id} className="py-6 first:pt-0">
                    <Link
                      to={`/artigo/${item.slug}`}
                      className="group grid grid-cols-1 sm:grid-cols-12 gap-5 items-start"
                    >
                      <div className="sm:col-span-8">
                        <div className="flex items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9] mb-2">
                          <span className="font-semibold uppercase tracking-[0.08em] text-[#8C1D24] dark:text-[#E05D64]">
                            {item.categoryName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatEditorialDate(item.publishedAt, language)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {item.readingTime} {t.home.minShort}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold leading-snug text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed mb-2">
                          {item.excerpt}
                        </p>
                        <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
                          {t.home.by} {item.authorName}
                        </p>
                      </div>

                      {item.coverImage ? (
                        <div className="sm:col-span-4">
                          <ArticleImage
                            src={item.coverImage}
                            alt={item.title}
                            categoryName={item.categoryName}
                            aspectClass="aspect-[4/3]"
                          />
                        </div>
                      ) : (
                        <div className="sm:col-span-4 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C1D24] dark:text-[#E05D64] mb-1.5">
                            {t.home.synthesis}
                          </p>
                          <p className="font-serif italic text-sm text-[#52524E] dark:text-[#A0A3A9] line-clamp-3">
                            {item.subtitle}
                          </p>
                        </div>
                      )}
                    </Link>
                  </article>
                ))}
              </div>
            </div>

            {/* Opinião Typographic Band */}
            {opinionStories.length > 0 && (
              <div className="border-t border-[#0E0E0E] dark:border-[#F3F2EE] pt-8">
                <div className="flex items-baseline justify-between mb-6">
                  <h2 className="font-serif text-xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                    {t.home.opinionEditorial}
                  </h2>
                  <Link
                    to="/categoria/opiniao"
                    className="text-xs font-semibold text-[#8C1D24] dark:text-[#E05D64] hover:underline underline-offset-4"
                  >
                    {t.home.opinionSection}
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {opinionStories.map((item) => (
                    <article
                      key={item.id}
                      className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-6"
                    >
                      <Link to={`/artigo/${item.slug}`} className="group block">
                        <p className="text-xs font-semibold text-[#8C1D24] dark:text-[#E05D64] mb-2">
                          {item.authorName} · {item.authorRole || t.home.columnistFallback}
                        </p>
                        <h3 className="font-serif italic text-xl font-medium leading-snug text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-3">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed">
                          {item.excerpt}
                        </p>
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <Sidebar />
          </div>
        </div>
      </section>

      {/* Meta Social Feed Widget */}
      <SocialFeedWidget />
    </div>
  );
};
