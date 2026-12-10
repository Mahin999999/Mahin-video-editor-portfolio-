import { ArrowUp, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { Profile, SiteSettings } from '../types/portfolio';

interface FooterProps {
  profile: Profile;
  settings: SiteSettings;
  onNavigateAdmin: () => void;
}

export function Footer({ profile, settings, onNavigateAdmin }: FooterProps) {
  const { lang, t } = useLanguage();
  const year = new Date().getFullYear();

  const footerNote =
    lang === 'bn'
      ? settings.footerTextBn || settings.footerTextEn
      : settings.footerTextEn;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#12101D] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-2xl font-extrabold text-white tracking-tight">
              {profile.name}
            </div>
            <p className="text-sm text-[#D4FF58] font-medium">
              {lang === 'bn' ? t.hero.tagline : profile.tagline}
            </p>
            {footerNote && (
              <p className="text-xs text-[#A49FB8] max-w-sm leading-relaxed">
                {footerNote}
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              {t.footer.quickLinks}
            </p>
            <ul className="space-y-2 text-sm text-[#A49FB8]">
              <li>
                <a href="#home" className="hover:text-white transition-colors">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#works" className="hover:text-white transition-colors">
                  {t.nav.works}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="#skills" className="hover:text-white transition-colors">
                  {t.nav.skills}
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-bold text-white uppercase tracking-wider">
              {t.footer.connect}
            </p>
            <ul className="space-y-2 text-sm text-[#A49FB8]">
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.contactEmail}
                </a>
              </li>
              {settings.facebookUrl && (
                <li>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Facebook
                  </a>
                </li>
              )}
              {settings.youtubeUrl && (
                <li>
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    YouTube
                  </a>
                </li>
              )}
              {settings.instagramUrl && (
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A49FB8]">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="inline-flex items-center gap-1.5 text-[#A49FB8] hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.footer.adminLogin}</span>
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-white hover:border-[#D4FF58] transition-colors cursor-pointer"
            >
              <span>{t.footer.backToTop}</span>
              <ArrowUp className="w-3.5 h-3.5 text-[#D4FF58]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
