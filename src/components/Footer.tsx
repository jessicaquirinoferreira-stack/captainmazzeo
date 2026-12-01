import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { usePortal } from '../context/PortalContext.tsx';
import { sanitizeHref } from '../utils/formatters.ts';

export const Footer: React.FC = () => {
  const { categories, settings, t } = usePortal();

  return (
    <footer className="border-t border-[#0E0E0E] dark:border-[#2C3038] bg-[#F1EFEA] dark:bg-[#0B0C0E] mt-20 transition-colors duration-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-20 lg:px-20 2xl:px-8 pt-14 pb-24 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E2DFD7] dark:border-[#23262B]">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo variant="footer" />
            </Link>
            <p className="text-sm text-[#52524E] dark:text-[#A0A3A9] leading-relaxed max-w-md">
              {settings.footerAbout}
            </p>
            <p className="text-xs text-[#52524E] dark:text-[#A0A3A9]">
              {t.footer.newsroomLabel}{' '}
              <span className="font-medium text-[#0E0E0E] dark:text-[#F3F2EE]">
                {settings.contactEmail}
              </span>
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0E0E0E] dark:text-[#F3F2EE] mb-4">
              {t.footer.editorialSections}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm text-[#52524E] dark:text-[#A0A3A9]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/categoria/${cat.slug}`}
                    className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0E0E0E] dark:text-[#F3F2EE] mb-4">
              {t.footer.institutionalSocial}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#52524E] dark:text-[#A0A3A9]">
              <li>
                <Link to="/admin" className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors">
                  {t.footer.adminPanel}
                </Link>
              </li>
              {settings.facebookUrl && sanitizeHref(settings.facebookUrl) && (
                <li>
                  <a
                    href={sanitizeHref(settings.facebookUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors"
                  >
                    {t.footer.officialFacebook}
                  </a>
                </li>
              )}
              {settings.instagramUrl && sanitizeHref(settings.instagramUrl) && (
                <li>
                  <a
                    href={sanitizeHref(settings.instagramUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors"
                  >
                    {t.footer.instagramBusiness}
                  </a>
                </li>
              )}
              {settings.whatsappUrl && sanitizeHref(settings.whatsappUrl) && (
                <li>
                  <a
                    href={sanitizeHref(settings.whatsappUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0E0E0E] dark:hover:text-[#F3F2EE] transition-colors"
                  >
                    {t.footer.whatsappChannel}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 grid grid-cols-1 md:grid-cols-3 items-center gap-4 text-xs text-[#52524E] dark:text-[#A0A3A9] text-center md:text-left">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. {t.footer.allRightsReserved}
          </p>

          <div className="flex justify-center">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#E2DFD7] dark:border-[#23262B] bg-[#F8F7F4] dark:bg-[#141619] text-[#52524E] dark:text-[#A0A3A9] hover:text-[#8C1D24] dark:hover:text-[#E05D64] hover:border-[#8C1D24]/40 dark:hover:border-[#E05D64]/40 transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>{t.subbar.newsroom}</span>
            </Link>
          </div>

          <p className="md:text-right">{t.footer.journalismLine}</p>
        </div>
      </div>
    </footer>
  );
};
