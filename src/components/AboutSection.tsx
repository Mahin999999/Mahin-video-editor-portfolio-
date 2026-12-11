import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import type { Profile } from '../types/portfolio';

interface AboutSectionProps {
  profile: Profile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  const { lang, t } = useLanguage();
  const [photoError, setPhotoError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const resolvedPhotoUrl = assetUrl(profile.profilePhotoUrl);
  const bioText = lang === 'bn' ? profile.bioBn || profile.bioEn : profile.bioEn;
  const philosophyText =
    lang === 'bn'
      ? profile.philosophyBn || profile.philosophyEn
      : profile.philosophyEn;

  return (
    <section
      id="about"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#F5F3F7] text-[#171525]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-bold text-[#6E42D9] mb-2">
              {t.about.kicker}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl font-extrabold text-[#171525] tracking-tight leading-[1.1]"
            >
              {t.about.headline}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="about-panel"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-xl bg-[#171525] text-[#D4FF58] hover:bg-[#242038] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isOpen ? t.about.hideAbout : t.about.showAbout}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id="about-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="pt-10 sm:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                {/* Portrait Column */}
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                  className="lg:col-span-5"
                >
                  <div className="h-full min-h-[340px] rounded-2xl overflow-hidden bg-[#171525] border border-[#171525]/10 shadow-lg">
                    {!photoError && resolvedPhotoUrl ? (
                      <img
                        src={resolvedPhotoUrl}
                        alt={`${profile.name} — ${profile.title}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setPhotoError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-10 text-white">
                        <User className="w-12 h-12 text-[#D4FF58] mb-3" />
                        <span className="font-display text-2xl font-bold">
                          {profile.name}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Editorial Bio Column */}
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                  className="lg:col-span-7 flex flex-col justify-between gap-8"
                >
                  <div>
                    <p className="text-base sm:text-lg text-[#36324A] leading-relaxed">
                      {bioText}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#171525]/12">
                    <div>
                      <p className="text-xs font-bold text-[#6E42D9] mb-1">
                        {t.about.experienceLabel}
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-[#171525]">
                        {profile.experienceLevel}
                      </p>
                    </div>
                    {philosophyText && (
                      <div>
                        <p className="text-xs font-bold text-[#6E42D9] mb-1">
                          {t.about.philosophyLabel}
                        </p>
                        <p className="text-sm text-[#36324A] leading-relaxed">
                          {philosophyText}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2.5 h-12 px-6 rounded-lg bg-[#171525] text-[#D4FF58] font-bold text-sm hover:bg-[#242038] transition-colors whitespace-nowrap"
                    >
                      <span>{t.about.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
