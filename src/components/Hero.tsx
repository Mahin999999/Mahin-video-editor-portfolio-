import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Clapperboard, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import { HERO_BANNER_IMAGE } from '../lib/defaults';
import type { Profile } from '../types/portfolio';
import type { ActiveVideoItem } from './VideoLightbox';

interface HeroProps {
  profile: Profile;
  onPlayShowreel: (video: ActiveVideoItem) => void;
}

const ROTATING_WORDS = [
  {
    text: 'STORIES',
    gradient: 'from-[#D4FF58] via-[#86EFAC] to-[#38BDF8]',
  },
  {
    text: 'MAGICAL',
    gradient: 'from-[#9D70FF] via-[#E879F9] to-[#38BDF8]',
  },
  {
    text: 'EMOTIONAL',
    gradient: 'from-[#FF704D] via-[#FB7185] to-[#FBBF24]',
  },
  {
    text: 'HAPPINESS',
    gradient: 'from-[#FDE047] via-[#D4FF58] to-[#34D399]',
  },
] as const;

export function Hero({ profile, onPlayShowreel }: HeroProps) {
  const { lang, t } = useLanguage();
  const [bannerError, setBannerError] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  const activeWord = ROTATING_WORDS[wordIndex];

  const availabilityText =
    lang === 'bn'
      ? profile.availabilityTextBn ||
        (profile.availabilityStatus === 'available'
          ? t.hero.availableLabel
          : profile.availabilityStatus === 'limited'
            ? t.hero.limitedLabel
            : t.hero.bookedLabel)
      : profile.availabilityTextEn ||
        (profile.availabilityStatus === 'available'
          ? t.hero.availableLabel
          : profile.availabilityStatus === 'limited'
            ? t.hero.limitedLabel
            : t.hero.bookedLabel);

  const resolvedBannerUrl =
    !profile.heroBannerUrl ||
    profile.heroBannerUrl.includes('hero_center_banner_1796906873850.jpg') ||
    profile.heroBannerUrl.includes('Picsart_26-12-10_19-36-31-322_017190d1.png')
      ? HERO_BANNER_IMAGE
      : assetUrl(profile.heroBannerUrl);

  useEffect(() => {
    setBannerError(false);
  }, [resolvedBannerUrl]);

  const hasRealShowreel =
    Boolean(profile.showreelUrl?.trim()) &&
    !profile.showreelUrl.includes('commondatastorage.googleapis.com/gtv-videos-bucket/sample');

  const openShowreel = () => {
    if (!hasRealShowreel) return;
    onPlayShowreel({
      title: `${profile.name} — Showreel`,
      description: profile.tagline,
      category: t.hero.roleLabel,
      videoUrl: profile.showreelUrl,
      videoProvider: profile.showreelProvider,
      thumbnailUrl: profile.showreelPosterUrl || resolvedBannerUrl,
      aspectRatio: '16:9',
    });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      {/* Subtle studio ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-b from-[#9D70FF]/14 via-[#D4FF58]/6 to-transparent blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto text-center">
        {/* Clean unboxed editorial role & availability line */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#C9C5D8] mb-5"
        >
          <span className="inline-flex items-center gap-1.5 text-[#D4FF58] font-semibold">
            <Clapperboard className="w-4 h-4" />
            <span>{t.hero.roleLabel}</span>
          </span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>{availabilityText}</span>
        </motion.div>

        {/* Oversized Animated MAHIN Typography + Main Headline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          <div className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-3">
            {profile.name}
          </div>
          <h1
            style={{ textWrap: 'balance' }}
            className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white max-w-4xl mx-auto leading-[1.08]"
          >
            {lang === 'bn' ? (
              t.hero.headline
            ) : (
              <>
                TURNING RAW FOOTAGE INTO{' '}
                <span className="inline-block align-baseline">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeWord.text}
                      initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -14, filter: 'blur(4px)' }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className={`inline-block bg-gradient-to-r ${activeWord.gradient} bg-clip-text text-transparent`}
                    >
                      {activeWord.text}.
                    </motion.span>
                  </AnimatePresence>
                </span>
              </>
            )}
          </h1>
        </motion.div>

        {/* Centered Hero PNG Banner (No video player overlay) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="relative mt-8 sm:mt-10 max-w-5xl mx-auto"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 bottom-0 top-8 rounded-full bg-gradient-to-tr from-[#9D70FF]/20 via-[#38BDF8]/12 to-[#D4FF58]/15 blur-3xl"
          />

          <div className="relative flex justify-center">
            {!bannerError && resolvedBannerUrl ? (
              <img
                src={resolvedBannerUrl}
                alt={`${profile.name} — ${t.hero.roleLabel} Creative Editing Tools Banner`}
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="relative z-10 w-full max-w-4xl h-auto object-contain select-none drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
              />
            ) : (
              <div className="w-full max-w-4xl aspect-[16/7] rounded-2xl border border-white/10 flex flex-col items-center justify-center bg-gradient-to-br from-[#1E1B30] via-[#262040] to-[#171525] p-8">
                <Clapperboard className="w-12 h-12 text-[#D4FF58] mb-3" />
                <p className="font-display text-2xl font-bold text-white">
                  {profile.name}
                </p>
                <p className="text-sm text-[#A49FB8] mt-1">{profile.tagline}</p>
              </div>
            )}
          </div>

          <div className="relative z-10 mx-auto max-w-4xl h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </motion.div>

        {/* Hero Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          {hasRealShowreel && (
            <button
              type="button"
              onClick={openShowreel}
              className="h-12 px-6 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center gap-2 hover:brightness-95 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.hero.playShowreel}</span>
            </button>
          )}

          <a
            href="#works"
            className={`h-12 px-6 rounded-lg text-sm inline-flex items-center gap-2 transition whitespace-nowrap shrink-0 ${
              hasRealShowreel
                ? 'bg-[#1E1B30] border border-white/15 text-white font-semibold hover:border-[#9D70FF]'
                : 'bg-[#D4FF58] text-[#171525] font-bold hover:brightness-95'
            }`}
          >
            <span>{t.hero.viewWork}</span>
            <ArrowUpRight className={`w-4 h-4 ${hasRealShowreel ? 'text-[#9D70FF]' : ''}`} />
          </a>

          <a
            href="#contact"
            className="h-12 px-6 rounded-lg border border-white/15 text-[#C9C5D8] font-semibold text-sm inline-flex items-center gap-2 hover:text-white hover:border-white/35 transition whitespace-nowrap shrink-0"
          >
            <span>{t.hero.hireMe}</span>
          </a>
        </motion.div>

        {/* Scroll Indicator */}
        <div className="mt-10 flex justify-center">
          <a
            href="#works"
            className="inline-flex flex-col items-center gap-1.5 text-xs text-[#A49FB8] hover:text-white transition-colors"
          >
            <span>{t.hero.scrollDown}</span>
            <ArrowDown className="w-4 h-4 text-[#D4FF58]" />
          </a>
        </div>
      </div>
    </section>
  );
}
