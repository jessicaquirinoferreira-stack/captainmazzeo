import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { SocialFeedItem } from '../types/portal.ts';
import { formatEditorialDate, sanitizeHref, sanitizeImageUrl } from '../utils/formatters.ts';
import { usePortal } from '../context/PortalContext.tsx';

export const SocialFeedWidget: React.FC = () => {
  const { settings, language, t } = usePortal();
  const [items, setItems] = useState<SocialFeedItem[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/social/feed');
      if (res.ok) {
        const data = (await res.json()) as {
          connected: boolean;
          items: SocialFeedItem[];
        };
        setConnected(Boolean(data.connected));
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      // Keep clean state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, []);

  return (
    <section
      aria-labelledby="social-feed-heading"
      className="border-t border-[#0E0E0E] dark:border-[#2C3038] pt-10 mt-14"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8C1D24] dark:text-[#E05D64] mb-1.5">
            {t.socialFeed.eyebrow}
          </p>
          <h2
            id="social-feed-heading"
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#0E0E0E] dark:text-[#F3F2EE]"
          >
            {t.socialFeed.heading}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#52524E] dark:text-[#A0A3A9]">
          {connected && (
            <button
              type="button"
              onClick={loadFeed}
              className="inline-flex items-center gap-1.5 hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{t.socialFeed.refresh}</span>
            </button>
          )}
          {settings.facebookUrl && sanitizeHref(settings.facebookUrl) && (
            <a
              href={sanitizeHref(settings.facebookUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] underline underline-offset-4"
            >
              Facebook
            </a>
          )}
          {settings.instagramUrl && sanitizeHref(settings.instagramUrl) && (
            <a
              href={sanitizeHref(settings.instagramUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] underline underline-offset-4"
            >
              Instagram
            </a>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-64 border border-[#E2DFD7] dark:border-[#23262B] bg-[#F1EFEA]/60 dark:bg-[#141619] animate-pulse"
            />
          ))}
        </div>
      ) : connected && items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((post) => {
            const safeImg = sanitizeImageUrl(post.imageUrl);
            const safeLink = sanitizeHref(post.permalink) || '#';
            return (
              <a
                key={post.id}
                href={safeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] flex flex-col justify-between transition-colors hover:border-[#0E0E0E] dark:hover:border-[#F3F2EE]"
              >
                <div>
                  {safeImg && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAE7DF] dark:bg-[#1B1E23]">
                      <img
                        src={safeImg}
                        alt={post.caption.slice(0, 90)}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between text-[11px] text-[#52524E] dark:text-[#A0A3A9] mb-2.5">
                      <span className="font-semibold uppercase tracking-wider text-[#8C1D24] dark:text-[#E05D64]">
                        {post.platform === 'instagram' ? 'Instagram' : 'Facebook'} · {post.accountName}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatEditorialDate(post.createdAt, language)}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#232321] dark:text-[#D9D7D0] line-clamp-3">
                      {post.caption}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-[#E2DFD7] dark:border-[#23262B] flex items-center justify-between text-xs font-medium text-[#52524E] dark:text-[#A0A3A9] group-hover:text-[#0E0E0E] dark:group-hover:text-[#F3F2EE]">
                  <span>{t.socialFeed.viewOriginal}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="border border-[#E2DFD7] dark:border-[#23262B] bg-white dark:bg-[#141619] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-serif text-lg font-medium text-[#0E0E0E] dark:text-[#F3F2EE] mb-1.5">
              {t.socialFeed.emptyTitle}
            </p>
            <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed">
              {t.socialFeed.emptyDesc}
            </p>
          </div>
          <Link
            to="/admin"
            className="px-5 py-2.5 text-xs font-semibold tracking-wide border border-[#0E0E0E] dark:border-[#F3F2EE] text-[#0E0E0E] dark:text-[#F3F2EE] hover:bg-[#0E0E0E] hover:text-white dark:hover:bg-[#F3F2EE] dark:hover:text-[#0E0E0E] transition-colors whitespace-nowrap shrink-0"
          >
            {t.socialFeed.configureMeta}
          </Link>
        </div>
      )}
    </section>
  );
};
