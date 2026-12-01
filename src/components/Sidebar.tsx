import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { formatEditorialDate } from '../utils/formatters.ts';

export const Sidebar: React.FC = () => {
  const { publishedArticles, settings, subscribeNewsletter, language, t } = usePortal();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const mostRead = useMemo(
    () => [...publishedArticles].sort((a, b) => b.views - a.views).slice(0, 5),
    [publishedArticles]
  );

  const trending = useMemo(
    () =>
      publishedArticles
        .filter((a) => a.isBreaking || a.categorySlug === 'economia' || a.categorySlug === 'opiniao')
        .slice(0, 3),
    [publishedArticles]
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setStatus('error');
      setErrorMsg(t.sidebar.errInvalidEmail);
      return;
    }
    setStatus('submitting');
    setErrorMsg('');
    try {
      await subscribeNewsletter(cleaned, 'sidebar');
      setStatus('done');
      setEmail('');
    } catch {
      setStatus('error');
      setErrorMsg(t.sidebar.errSubscribe);
    }
  };

  return (
    <aside className="space-y-10">
      {/* Most Read */}
      <section aria-labelledby="sidebar-mais-lidas">
        <div className="flex items-baseline justify-between pb-3 border-b border-[#0E0E0E] dark:border-[#F3F2EE]">
          <h2
            id="sidebar-mais-lidas"
            className="font-serif text-lg font-semibold tracking-tight text-[#0E0E0E] dark:text-[#F3F2EE]"
          >
            {t.sidebar.mostRead}
          </h2>
          <span className="font-mono text-[11px] text-[#52524E] dark:text-[#A0A3A9] tabular-nums">
            {t.sidebar.last24h}
          </span>
        </div>

        <ol className="divide-y divide-[#E2DFD7] dark:divide-[#23262B]">
          {mostRead.map((item, idx) => (
            <li key={item.id} className="py-4 first:pt-4 last:pb-2">
              <Link to={`/artigo/${item.slug}`} className="group flex items-start gap-3.5">
                <span className="font-mono text-sm font-medium text-[#8C1D24] dark:text-[#E05D64] tabular-nums pt-0.5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-1">
                    <span className="font-medium">{item.categoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {item.readingTime} {t.home.minShort}
                    </span>
                  </div>
                  <h3 className="font-serif text-[15px] leading-snug font-medium text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:text-[#8C1D24] dark:group-hover:text-[#E05D64] transition-colors">
                    {item.title}
                  </h3>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Trending in Newsroom */}
      {trending.length > 0 && (
        <section
          aria-labelledby="sidebar-trending"
          className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-6"
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2DFD7] dark:border-[#23262B]">
            <h2
              id="sidebar-trending"
              className="font-serif text-base font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]"
            >
              {t.sidebar.trendingTitle}
            </h2>
            <ArrowUpRight className="w-4 h-4 text-[#8C1D24] dark:text-[#E05D64]" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            {trending.map((item) => (
              <Link key={item.id} to={`/artigo/${item.slug}`} className="block group">
                <p className="text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-1">
                  <span>{item.authorName}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    {formatEditorialDate(item.publishedAt, language)}
                  </span>
                </p>
                <h3 className="font-serif text-sm font-medium leading-snug text-[#0E0E0E] dark:text-[#F3F2EE] group-hover:underline underline-offset-4">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Daily Newsletter */}
      {settings.newsletterEnabled && (
        <section
          aria-labelledby="sidebar-newsletter"
          className="border border-[#0E0E0E] dark:border-[#2C3038] bg-[#F1EFEA] dark:bg-[#141619] p-6"
        >
          <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8C1D24] dark:text-[#E05D64] mb-2">
            {t.sidebar.morningEdition}
          </p>
          <h2
            id="sidebar-newsletter"
            className="font-serif text-xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE] mb-2"
          >
            {t.sidebar.newsletterTitle}
          </h2>
          <p className="text-xs text-[#52524E] dark:text-[#A0A3A9] leading-relaxed mb-4">
            {t.sidebar.newsletterDesc}
          </p>

          {status === 'done' ? (
            <div className="flex items-start gap-2.5 p-3 border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#0B0C0E] text-xs text-[#0E0E0E] dark:text-[#F3F2EE]">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.sidebar.newsletterDone}</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2.5" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                {t.sidebar.emailSrLabel}
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.sidebar.emailPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B0C0E] border border-[#E2DFD7] dark:border-[#23262B] text-[#0E0E0E] dark:text-[#F3F2EE] placeholder:text-[#8E8D88] focus:outline-none focus:border-[#0E0E0E] dark:focus:border-[#F3F2EE]"
                required
              />
              {status === 'error' && (
                <p className="text-xs text-[#8C1D24] dark:text-[#F87171]">{errorMsg}</p>
              )}
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full py-2.5 px-4 text-xs font-semibold tracking-wide bg-[#0E0E0E] text-[#F8F7F4] dark:bg-[#F3F2EE] dark:text-[#0E0E0E] hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
              >
                {status === 'submitting' ? t.sidebar.registering : t.sidebar.subscribeBtn}
              </button>
            </form>
          )}
        </section>
      )}
    </aside>
  );
};
