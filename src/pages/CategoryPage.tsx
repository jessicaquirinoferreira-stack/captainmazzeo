import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePortal } from '../context/PortalContext.tsx';
import { ArticleImage } from '../components/ArticleImage.tsx';
import { Sidebar } from '../components/Sidebar.tsx';
import { formatEditorialDate } from '../utils/formatters.ts';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, publishedArticles, language, t } = usePortal();

  const category = useMemo(
    () => categories.find((c) => c.slug === slug),
    [categories, slug]
  );

  const items = useMemo(
    () => publishedArticles.filter((a) => a.categorySlug === slug),
    [publishedArticles, slug]
  );

  const lead = items[0];
  const rest = items.slice(1);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-10 sm:py-12">
      <div className="pb-8 mb-10 border-b border-[#0E0E0E] dark:border-[#F3F2EE]">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8C1D24] dark:text-[#E05D64] mb-2">
          {t.category.editorialSection}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-3">
          {category ? category.name : t.category.fallbackTitle}
        </h1>
        {category && (
          <p className="text-base text-[#52524E] dark:text-[#A0A3A9] max-w-2xl">
            {category.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-8">
          {items.length === 0 ? (
            <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-10 text-center">
              <p className="font-serif text-xl text-[#0E0E0E] dark:text-[#F3F2EE] mb-2">
                {t.category.emptyTitle}
              </p>
              <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] mb-5">
                {t.category.emptyDesc}
              </p>
              <Link
                to="/"
                className="inline-block px-5 py-2.5 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E]"
              >
                {t.category.backToCover}
              </Link>
            </div>
          ) : (
            <div className="space-y-10">
              {lead && (
                <article className="pb-10 border-b border-[#E2DFD7] dark:border-[#23262B]">
                  <Link to={`/artigo/${lead.slug}`} className="group block">
                    {lead.coverImage && (
                      <ArticleImage
                        src={lead.coverImage}
                        alt={lead.title}
                        categoryName={lead.categoryName}
                        aspectClass="aspect-[16/9]"
                        className="mb-5"
                      />
                    )}
                    <div className="flex items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9] mb-2.5">
                      <span className="font-semibold uppercase tracking-[0.08em] text-[#8C1D24] dark:text-[#E05D64]">
                        {lead.categoryName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatEditorialDate(lead.publishedAt, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {lead.readingTime} {t.home.minShort}
                      </span>
                    </div>
                    <h2 className="font-serif text-3xl font-semibold leading-tight text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-3">
                      {lead.title}
                    </h2>
                    <p className="text-base text-[#52524E] dark:text-[#A0A3A9] leading-relaxed mb-3">
                      {lead.subtitle}
                    </p>
                    <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
                      {t.home.by} {lead.authorName}
                    </p>
                  </Link>
                </article>
              )}

              {rest.length > 0 && (
                <div className="divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
                  {rest.map((item) => (
                    <article key={item.id} className="py-6 first:pt-0">
                      <Link
                        to={`/artigo/${item.slug}`}
                        className="group grid grid-cols-1 sm:grid-cols-12 gap-5 items-start"
                      >
                        <div className={item.coverImage ? 'sm:col-span-8' : 'sm:col-span-12'}>
                          <div className="flex items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9] mb-1.5">
                            <span className="font-mono tabular-nums">
                              {formatEditorialDate(item.publishedAt, language)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{item.authorName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {item.readingTime} {t.home.minShort}
                            </span>
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors mb-2">
                            {item.title}
                          </h3>
                          <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed">
                            {item.excerpt}
                          </p>
                        </div>
                        {item.coverImage && (
                          <div className="sm:col-span-4">
                            <ArticleImage
                              src={item.coverImage}
                              alt={item.title}
                              categoryName={item.categoryName}
                              aspectClass="aspect-[4/3]"
                            />
                          </div>
                        )}
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <Sidebar />
        </div>
      </div>
    </div>
  );
};
