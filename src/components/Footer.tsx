import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { Profile } from '../types/portfolio';

interface FooterProps {
  profile: Profile;
}

export function Footer({ profile }: FooterProps) {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#12101D] py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pr-16 sm:pr-20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A49FB8]">
        <p>
          © {year} {profile.name}. All rights reserved.
        </p>

        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-white hover:border-[#D4FF58] transition-colors cursor-pointer"
        >
          <span>{t.footer.backToTop}</span>
          <ArrowUp className="w-3.5 h-3.5 text-[#D4FF58]" />
        </button>
      </div>
    </footer>
  );
}
