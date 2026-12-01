import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Share2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { ArticleImage } from '../components/ArticleImage.tsx';
import { ArticleComments } from '../components/ArticleComments.tsx';
import { EditorialProse } from '../components/EditorialProse.tsx';
import { Sidebar } from '../components/Sidebar.tsx';
import { formatEditorialDate } from '../utils/formatters.ts';

export const ArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { articles, authors, language, t } = usePortal();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const article = useMemo(
    () => articles.find((a) => a.slug === slug) || articles.find((a) => a.id === slug),
    [articles, slug]
  );

  const authorProfile = useMemo(
    () => authors.find((au) => au.id === article?.authorId || au.name === article?.authorName),
    [authors, article]
  );

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    return articles
      .filter((a) => a.status === 'published' && a.id !== article.id)
      .sort((a, b) =>
        a.categorySlug === article.categorySlug ? -1 : b.categorySlug === article.categorySlug ? 1 : 0
      )
      .slice(0, 3);
  }, [articles, article]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  if (!article) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-3">
          {t.article.notFoundTitle}
        </h1>
        <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] mb-6">
          {t.article.notFoundDesc}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#0E0E0E] text-white dark:bg-[#F3F2EE] dark:text-[#0E0E0E]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.article.backToCover}</span>
        </Link>
      </div>
    );
  }

  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(article.title);

  return (
    <>
      {/* Subtle Reading Progress Bar */}
      <div
        className="fixed top-16 sm:top-[72px] left-0 right-0 h-[2px] z-30 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[#8C1D24] dark:bg-[#E05D64] transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <article className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 py-10 sm:py-12">
        {/* Article Header */}
        <header className="max-w-3xl mx-auto mb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52524E] dark:text-[#A0A3A9] mb-4">
            <Link to="/" className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE]">
              {t.article.cover}
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/categoria/${article.categorySlug}`}
              className="font-semibold uppercase tracking-[0.1em] text-[#8C1D24] dark:text-[#E05D64]"
            >
              {article.categoryName}
            </Link>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatEditorialDate(article.publishedAt, language, true)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {article.readingTime} {t.article.minRead}
            </span>
          </div>

          <h1 className="font-serif text-[clamp(2rem,3.8vw,3.2rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#0E0E0E] dark:text-[#F3F2EE] mb-5">
            {article.title}
          </h1>

          <p className="text-lg sm:text-xl text-[#52524E] dark:text-[#A0A3A9] leading-relaxed mb-7">
            {article.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#E2DFD7] dark:border-[#23262B]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] flex items-center justify-center font-serif text-sm font-semibold shrink-0">
                {authorProfile?.initials || article.authorName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                  {article.authorName}
                </p>
                <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
                  {authorProfile?.role || article.authorRole || t.article.newsroomFallback}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.article.linkCopied : t.article.copyLink}</span>
              </button>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </a>
              <a
                href={`https://wa.me/?text=${shareTitle}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE] transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </header>

        {/* Featured Cover Photo */}
        {article.coverImage && (
          <figure className="max-w-4xl mx-auto mb-12">
            <ArticleImage
              src={article.coverImage}
              alt={article.title}
              categoryName={article.categoryName}
              aspectClass="aspect-[16/9]"
            />
            {article.coverCaption && (
              <figcaption className="mt-2.5 text-xs font-serif italic text-[#52524E] dark:text-[#A0A3A9]">
                {article.coverCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Asymmetric Reading Grid + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <div className="max-w-[68ch] mx-auto lg:mx-0">
              <EditorialProse content={article.content} />

              {/* Author Bio Footnote */}
              {authorProfile && (
                <div className="mt-12 pt-8 border-t border-[#0E0E0E] dark:border-[#2C3038] flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] flex items-center justify-center font-serif text-base font-semibold shrink-0">
                    {authorProfile.initials}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C1D24] dark:text-[#E05D64] mb-1">
                      {t.article.aboutAuthor}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]">
                      {authorProfile.name}
                    </h3>
                    <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] mb-2">
                      {authorProfile.role}
                    </p>
                    <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed">
                      {authorProfile.bio}
                    </p>
                  </div>
                </div>
              )}

              {/* Reader Comments */}
              <ArticleComments articleId={article.id} />

              {/* Related Stories */}
              {relatedArticles.length > 0 && (
                <section className="mt-14 pt-8 border-t border-[#E2DFD7] dark:border-[#23262B]">
                  <h2 className="font-serif text-xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-6">
                    {t.article.readAlso}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {relatedArticles.map((rel) => (
                      <Link key={rel.id} to={`/artigo/${rel.slug}`} className="group block">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C1D24] dark:text-[#E05D64] mb-1.5">
                          {rel.categoryName}
                        </p>
                        <h3 className="font-serif text-base font-medium leading-snug text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:underline underline-offset-4">
                          {rel.title}
                        </h3>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <Sidebar />
          </div>
        </div>
      </article>
    </>
  );
};
