import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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

const ROTATING_PHRASES = [
  {
    text: 'MAGICAL STORIES',
    gradient: 'from-[#9D70FF] via-[#E879F9] to-[#38BDF8]',
  },
  {
    text: 'EMOTIONAL STORIES',
    gradient: 'from-[#FF704D] via-[#FB7185] to-[#FBBF24]',
  },
  {
    text: 'REAL HAPPINESS',
    gradient: 'from-[#FDE047] via-[#D4FF58] to-[#34D399]',
  },
  {
    text: 'STORIES THAT SELL',
    gradient: 'from-[#D4FF58] via-[#86EFAC] to-[#38BDF8]',
  },
] as const;

const FLARE_PARTICLES = [
  { id: 1, posClass: 'left-[10%] bottom-[6%]', sizeClass: 'w-2 h-2', colorClass: 'bg-[#D4FF58] shadow-[0_0_12px_rgba(212,255,88,0.85)]', driftX: 18, riseY: -190, duration: 4.8, delay: 0.1 },
  { id: 2, posClass: 'left-[16%] bottom-[10%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-[#9D70FF] shadow-[0_0_10px_rgba(157,112,255,0.9)]', driftX: -16, riseY: -220, duration: 5.4, delay: 1.2 },
  { id: 3, posClass: 'left-[21%] bottom-[5%]', sizeClass: 'w-2.5 h-2.5', colorClass: 'bg-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.85)]', driftX: 20, riseY: -240, duration: 6.1, delay: 0.6 },
  { id: 4, posClass: 'left-[26%] bottom-[8%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-[#FDE047] shadow-[0_0_10px_rgba(253,224,71,0.9)]', driftX: -14, riseY: -195, duration: 4.5, delay: 2.1 },
  { id: 5, posClass: 'left-[32%] bottom-[5%]', sizeClass: 'w-2 h-2', colorClass: 'bg-[#E879F9] shadow-[0_0_14px_rgba(232,121,249,0.85)]', driftX: 20, riseY: -250, duration: 5.8, delay: 0.9 },
  { id: 6, posClass: 'left-[37%] bottom-[9%]', sizeClass: 'w-2.5 h-2.5', colorClass: 'bg-[#D4FF58]/90 shadow-[0_0_16px_rgba(212,255,88,0.8)]', driftX: -22, riseY: -260, duration: 6.4, delay: 1.8 },
  { id: 7, posClass: 'left-[43%] bottom-[5%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]', driftX: 16, riseY: -215, duration: 4.9, delay: 0.3 },
  { id: 8, posClass: 'left-[48%] bottom-[7%]', sizeClass: 'w-2.5 h-2.5', colorClass: 'bg-[#9D70FF] shadow-[0_0_16px_rgba(157,112,255,0.9)]', driftX: -18, riseY: -265, duration: 5.7, delay: 2.5 },
  { id: 9, posClass: 'left-[53%] bottom-[5%]', sizeClass: 'w-2 h-2', colorClass: 'bg-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.85)]', driftX: 20, riseY: -235, duration: 5.1, delay: 1.5 },
  { id: 10, posClass: 'left-[58%] bottom-[9%]', sizeClass: 'w-2.5 h-2.5', colorClass: 'bg-[#D4FF58]/90 shadow-[0_0_16px_rgba(212,255,88,0.85)]', driftX: -22, riseY: -270, duration: 6.2, delay: 0.4 },
  { id: 11, posClass: 'left-[64%] bottom-[6%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-[#E879F9] shadow-[0_0_10px_rgba(232,121,249,0.9)]', driftX: 16, riseY: -205, duration: 4.6, delay: 2.8 },
  { id: 12, posClass: 'left-[69%] bottom-[8%]', sizeClass: 'w-2 h-2', colorClass: 'bg-white shadow-[0_0_12px_rgba(255,255,255,0.85)]', driftX: -20, riseY: -245, duration: 5.5, delay: 1.1 },
  { id: 13, posClass: 'left-[74%] bottom-[5%]', sizeClass: 'w-2.5 h-2.5', colorClass: 'bg-[#9D70FF] shadow-[0_0_14px_rgba(157,112,255,0.9)]', driftX: 22, riseY: -255, duration: 5.9, delay: 2.2 },
  { id: 14, posClass: 'left-[79%] bottom-[7%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-[#D4FF58] shadow-[0_0_10px_rgba(212,255,88,0.9)]', driftX: -16, riseY: -200, duration: 4.7, delay: 0.7 },
  { id: 15, posClass: 'left-[84%] bottom-[5%]', sizeClass: 'w-2 h-2', colorClass: 'bg-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.85)]', driftX: 18, riseY: -225, duration: 5.3, delay: 1.9 },
  { id: 16, posClass: 'left-[89%] bottom-[9%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-[#FDE047] shadow-[0_0_10px_rgba(253,224,71,0.9)]', driftX: -16, riseY: -195, duration: 4.9, delay: 3.1 },
  { id: 17, posClass: 'left-[29%] bottom-[4%]', sizeClass: 'w-1 h-1', colorClass: 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)]', driftX: 14, riseY: -230, duration: 4.2, delay: 3.4 },
  { id: 18, posClass: 'left-[45%] bottom-[4%]', sizeClass: 'w-1 h-1', colorClass: 'bg-[#D4FF58] shadow-[0_0_8px_rgba(212,255,88,0.95)]', driftX: -14, riseY: -240, duration: 4.4, delay: 0.8 },
  { id: 19, posClass: 'left-[61%] bottom-[4%]', sizeClass: 'w-1.5 h-1.5', colorClass: 'bg-[#38BDF8] shadow-[0_0_10px_rgba(56,189,248,0.9)]', driftX: 16, riseY: -220, duration: 5.0, delay: 2.0 },
  { id: 20, posClass: 'left-[76%] bottom-[5%]', sizeClass: 'w-1 h-1', colorClass: 'bg-[#E879F9] shadow-[0_0_8px_rgba(232,121,249,0.95)]', driftX: -14, riseY: -210, duration: 4.3, delay: 1.4 },
] as const;

export function Hero({ profile, onPlayShowreel }: HeroProps) {
  const { lang, t } = useLanguage();
  const [bannerError, setBannerError] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  const activePhrase = ROTATING_PHRASES[shouldReduceMotion ? 0 : phraseIndex];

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
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[900px] h-[360px] sm:h-[420px] bg-gradient-to-b from-[#9D70FF]/14 via-[#D4FF58]/6 to-transparent blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto text-center">
        {/* Clean unboxed editorial role & availability line */}
        <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#C9C5D8] mb-5">
          <span className="inline-flex items-center gap-1.5 text-[#D4FF58] font-semibold">
            <Clapperboard className="w-4 h-4" />
            <span>{t.hero.roleLabel}</span>
          </span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>{availabilityText}</span>
        </div>

        {/* Immediate visible MAHIN typography + Main Headline */}
        <div>
          <div className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-3">
            {profile.name}
          </div>
          <h1
            style={{ textWrap: 'balance' }}
            className="font-display text-[1.75rem] sm:text-5xl lg:text-[3.5rem] xl:text-6xl font-bold tracking-tight text-white max-w-5xl mx-auto leading-[1.12]"
          >
            {lang === 'bn' ? (
              t.hero.headline
            ) : (
              <>
                TURNING RAW FOOTAGE INTO{' '}
                {shouldReduceMotion ? (
                  <span
                    className={`inline-block bg-gradient-to-r ${activePhrase.gradient} bg-clip-text text-transparent`}
                  >
                    {activePhrase.text}.
                  </span>
                ) : (
                  <span className="inline-grid place-items-center align-baseline max-w-full">
                    {/* Invisible width reservation spacer matching longest phrase */}
                    <span
                      aria-hidden="true"
                      className="col-start-1 row-start-1 invisible pointer-events-none select-none md:whitespace-nowrap"
                    >
                      EMOTIONAL STORIES.
                    </span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={activePhrase.text}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeInOut' }}
                        className={`col-start-1 row-start-1 inline-block bg-gradient-to-r ${activePhrase.gradient} bg-clip-text text-transparent md:whitespace-nowrap`}
                      >
                        {activePhrase.text}.
                      </motion.span>
                    </AnimatePresence>
                  </span>
                )}
              </>
            )}
          </h1>
        </div>

        {/* Centered Hero PNG Banner (No video player overlay) */}
        <div className="relative mt-8 sm:mt-10 max-w-5xl mx-auto">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 bottom-0 top-8 rounded-full bg-gradient-to-tr from-[#9D70FF]/20 via-[#38BDF8]/12 to-[#D4FF58]/15 blur-3xl"
          />

          <div className="relative isolate flex justify-center">
            {/* Waving upward flare plumes & glowing particles behind the PNG (no clipping box border) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-4 sm:-inset-x-12 lg:-inset-x-16 -top-10 sm:-top-14 -bottom-6 z-0 [mask-image:radial-gradient(ellipse_70%_50%_at_50%_52%,black_32%,transparent_95%)]"
            >
              {/* Soft upward flare ribbons */}
              {!shouldReduceMotion && (
                <>
                  <motion.div
                    animate={{
                      y: [20, -90, -170],
                      x: [-14, 18, -10],
                      opacity: [0, 0.36, 0],
                      scale: [0.88, 1.08, 0.94],
                    }}
                    transition={{
                      duration: 6.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute left-[18%] bottom-0 w-56 h-56 rounded-full bg-radial from-[#9D70FF]/35 via-[#38BDF8]/15 to-transparent blur-3xl will-change-transform"
                  />
                  <motion.div
                    animate={{
                      y: [15, -100, -180],
                      x: [16, -18, 12],
                      opacity: [0, 0.32, 0],
                      scale: [0.84, 1.1, 0.92],
                    }}
                    transition={{
                      duration: 7.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: 2.1,
                    }}
                    className="absolute right-[18%] bottom-0 w-60 h-60 rounded-full bg-radial from-[#D4FF58]/28 via-[#9D70FF]/15 to-transparent blur-3xl will-change-transform"
                  />
                </>
              )}

              {/* Waving upward ember & flare particles */}
              {!shouldReduceMotion &&
                FLARE_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    animate={{
                      y: [0, p.riseY * 0.45, p.riseY],
                      x: [0, p.driftX, -p.driftX * 0.75, p.driftX * 0.45, 0],
                      opacity: [0, 0.88, 0.72, 0],
                      scale: [0.4, 1.1, 0.85, 0.3],
                    }}
                    transition={{
                      duration: p.duration,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: p.delay,
                    }}
                    className={`absolute rounded-full will-change-transform ${p.posClass} ${p.sizeClass} ${p.colorClass}`}
                  />
                ))}
            </div>

            {!bannerError && resolvedBannerUrl ? (
              <img
                src={resolvedBannerUrl}
                alt={`${profile.name} — ${t.hero.roleLabel} Creative Editing Tools Banner`}
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="relative z-10 w-full max-w-4xl h-auto object-contain select-none transform-gpu"
              />
            ) : (
              <div className="relative z-10 w-full max-w-4xl aspect-[16/7] rounded-2xl border border-white/10 flex flex-col items-center justify-center bg-gradient-to-br from-[#1E1B30] via-[#262040] to-[#171525] p-8">
                <Clapperboard className="w-12 h-12 text-[#D4FF58] mb-3" />
                <p className="font-display text-2xl font-bold text-white">
                  {profile.name}
                </p>
                <p className="text-sm text-[#A49FB8] mt-1">{profile.tagline}</p>
              </div>
            )}
          </div>

          <div className="relative z-10 mx-auto max-w-4xl h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>

        {/* Hero Action Buttons — immediately crisp and visible on load */}
        <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {hasRealShowreel && (
            <button
              type="button"
              onClick={openShowreel}
              className="h-11 sm:h-12 px-5 sm:px-6 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-95 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.hero.playShowreel}</span>
            </button>
          )}

          <a
            href="#works"
            className={`h-11 sm:h-12 px-5 sm:px-6 rounded-lg text-sm inline-flex items-center justify-center gap-2 transition whitespace-nowrap shrink-0 ${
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
            className="h-11 sm:h-12 px-5 sm:px-6 rounded-lg border border-white/15 text-[#C9C5D8] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:text-white hover:border-white/35 transition whitespace-nowrap shrink-0"
          >
            <span>{t.hero.hireMe}</span>
          </a>
        </div>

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
