import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  onNavigateAdmin: () => void;
}

export function Navbar({ onNavigateAdmin }: NavbarProps) {
  const { lang, toggleLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#home', label: t.nav.home },
    { href: '#works', label: t.nav.works },
    { href: '#about', label: t.nav.about },
    { href: '#skills', label: t.nav.skills },
    { href: '#contact', label: t.nav.contact },
  ];

  const handleMobileNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#171525]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white hover:text-[#D4FF58] transition-colors whitespace-nowrap shrink-0"
        >
          MAHIN
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C9C5D8]"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-white transition-colors whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#D4FF58] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary Hire Me Action + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language"
            className="h-10 px-3 rounded-lg border border-white/15 bg-[#1E1B30] hover:border-[#9D70FF] text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#9D70FF]" />
            <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>

          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#D4FF58] text-[#171525] text-xs sm:text-sm font-bold hover:brightness-95 transition-all whitespace-nowrap shrink-0"
          >
            {t.nav.hireMe}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-lg border border-white/15 bg-[#1E1B30] text-white flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden bg-[#171525] border-b border-white/10 px-4 py-5 shadow-xl"
          >
            <nav className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleMobileNavClick(item.href)}
                  className="text-left px-3 py-2.5 rounded-lg text-base font-medium text-[#C9C5D8] hover:text-white hover:bg-white/5 transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 mt-2 border-t border-white/10 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleMobileNavClick('#contact')}
                  className="flex-1 h-11 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm"
                >
                  {t.nav.hireMe}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigateAdmin();
                  }}
                  className="h-11 px-4 rounded-lg border border-white/15 text-xs font-medium text-[#C9C5D8] hover:text-white"
                >
                  {t.nav.admin}
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
