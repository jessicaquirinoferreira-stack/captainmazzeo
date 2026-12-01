import React, { useEffect, useState } from 'react';
import { usePortal } from '../context/PortalContext.tsx';
import { sanitizeHref } from '../utils/formatters.ts';

interface PublicSocialInfo {
  instagram?: { connected?: boolean; username?: string; url?: string };
  facebook?: { connected?: boolean; accountName?: string; url?: string };
}

export const FloatingSocialButtons: React.FC = () => {
  const { settings, t } = usePortal();
  const [publicSocial, setPublicSocial] = useState<PublicSocialInfo | null>(null);

  useEffect(() => {
    fetch('/api/social/public')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setPublicSocial(data);
      })
      .catch(() => {
        // Fallback to settings URLs
      });
  }, []);

  const configuredInstagram = settings.instagramUrl ? sanitizeHref(settings.instagramUrl) : null;
  const connectedInstagram = publicSocial?.instagram?.url
    ? sanitizeHref(publicSocial.instagram.url)
    : null;
  const instagramHref =
    configuredInstagram && configuredInstagram !== 'https://instagram.com/' && configuredInstagram !== 'https://instagram.com'
      ? configuredInstagram
      : connectedInstagram || configuredInstagram || 'https://instagram.com';

  const whatsappHref =
    (settings.whatsappUrl ? sanitizeHref(settings.whatsappUrl) : null) ||
    'https://wa.me/?text=Acompanhe%20as%20not%C3%ADcias%20do%20portal%20Capitan%20Mazzeo';

  return (
    <div
      className="fixed bottom-3 left-2 sm:bottom-5 sm:left-3 z-40 flex flex-col gap-2 pointer-events-none"
      aria-label={t.floating.socialAria}
    >
      {/* Official Instagram Floating Button */}
      <a
        href={instagramHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.floating.instagramAria}
        title={t.floating.instagramTitle}
        className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white shadow-md ring-1 ring-black/10 dark:ring-white/15 bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] hover:scale-105 active:scale-95 transition-transform"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 sm:w-[22px] sm:h-[22px] fill-current"
          aria-hidden="true"
        >
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 6.85a5.15 5.15 0 1 1 0 10.3 5.15 5.15 0 0 1 0-10.3Zm0 1.8a3.35 3.35 0 1 0 0 6.7 3.35 3.35 0 0 0 0-6.7Z" />
        </svg>
      </a>

      {/* Official WhatsApp Floating Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.floating.whatsappAria}
        title={t.floating.whatsappTitle}
        className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white shadow-md ring-1 ring-black/10 dark:ring-white/15 bg-[#25D366] hover:bg-[#1EBE5D] hover:scale-105 active:scale-95 transition-all"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 sm:w-[22px] sm:h-[22px] fill-current"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.33 4.96L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.81 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.04.9 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.08.13.08.72-.16 1.4Z" />
        </svg>
      </a>
    </div>
  );
};
