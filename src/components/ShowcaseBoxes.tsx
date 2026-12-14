import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  Aperture,
  ArrowRight,
  ChevronDown,
  Clapperboard,
  Film,
  Image as ImageIcon,
  Layers,
  Scissors,
  Sliders,
  Smartphone,
  User,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import {
  BOX_ABOUT_IMAGE,
  BOX_SKILLS_IMAGE,
  PROFILE_PORTRAIT_IMAGE,
} from '../lib/defaults';
import type { Profile, Skill } from '../types/portfolio';

type BoxKey = 'about' | 'skills';

interface ShowcaseBoxesProps {
  profile: Profile;
  skills: Skill[];
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Scissors,
  Layers,
  Sliders,
  Volume2,
  Film,
  Wand2,
  Smartphone,
  Clapperboard,
  Aperture,
  Image: ImageIcon,
};

export function ShowcaseBoxes({ profile, skills }: ShowcaseBoxesProps) {
  const { lang, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [activeBox, setActiveBox] = useState<BoxKey | null>(null);
  const [photoError, setPhotoError] = useState(false);

  // Sync navbar anchor clicks (#about, #skills) directly to opening the matching box
  useEffect(() => {
    const openTarget = (target: string) => {
      if (target === 'about' || target === 'skills') {
        setActiveBox(target);
      }
    };
    const syncFromHash = () => openTarget(window.location.hash.replace('#', ''));
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute('href')?.replace('#', '') ?? '';
      openTarget(href);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    document.addEventListener('click', onAnchorClick);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      document.removeEventListener('click', onAnchorClick);
    };
  }, []);

  const resolvedPhotoUrl =
    !profile.profilePhotoUrl ||
    profile.profilePhotoUrl.includes('mahin_profile_portrait_1796906874709.jpg')
      ? PROFILE_PORTRAIT_IMAGE
      : assetUrl(profile.profilePhotoUrl);

  useEffect(() => {
    setPhotoError(false);
  }, [resolvedPhotoUrl]);

  const bioText = lang === 'bn' ? profile.bioBn || profile.bioEn : profile.bioEn;
  const philosophyText =
    lang === 'bn'
      ? profile.philosophyBn || profile.philosophyEn
      : profile.philosophyEn;

  const publishedSkills = skills.filter((s) => s.published);
  const disciplines = publishedSkills.filter((s) => s.type === 'skill');
  const softwareList = publishedSkills.filter((s) => s.type === 'software');

  const boxes: {
    id: BoxKey;
    label: string;
    image: string;
    glowClass: string;
  }[] = [
    {
      id: 'about',
      label: t.boxes.aboutName,
      image: BOX_ABOUT_IMAGE,
      glowClass: 'from-[#38BDF8]/25 via-[#9D70FF]/15 to-transparent',
    },
    {
      id: 'skills',
      label: t.boxes.skillsName,
      image: BOX_SKILLS_IMAGE,
      glowClass: 'from-[#9D70FF]/25 via-[#D4FF58]/15 to-transparent',
    },
  ];

  const handleToggleBox = (id: BoxKey) => {
    setActiveBox((prev) => (prev === id ? null : id));
  };

  const activeBoxMeta = boxes.find((b) => b.id === activeBox) ?? null;
  const inactiveBoxes = boxes.filter((b) => b.id !== activeBox);

  const layoutTransition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.36, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#141221]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
            {t.boxes.kicker}
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight"
          >
            {t.boxes.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#A49FB8]">
            {t.boxes.subtitle}
          </p>
        </div>

        <LayoutGroup>
          {!activeBox || !activeBoxMeta ? (
            /* Default Packed State: 2 compact boxes centered with ~1/3 of logo popping out above the top */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 lg:gap-x-8 gap-y-16 sm:gap-y-8 pt-12 sm:pt-14 max-w-xl mx-auto">
              {boxes.map((box, index) => (
                <motion.button
                  key={box.id}
                  id={box.id}
                  layoutId={`showcase-box-${box.id}`}
                  type="button"
                  onClick={() => handleToggleBox(box.id)}
                  aria-expanded={false}
                  aria-controls="dossier-panel"
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ layout: layoutTransition }}
                  className="group relative scroll-mt-24 w-full max-w-[230px] sm:max-w-none mx-auto rounded-2xl border border-white/12 bg-[#1E1B30] hover:border-[#9D70FF]/70 hover:bg-[#221E36] px-3.5 pb-3 pt-0 flex flex-col items-center justify-end text-center transition-colors cursor-pointer overflow-visible"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
                  >
                    <div
                      className={`absolute inset-x-4 -top-4 h-28 rounded-full bg-radial ${box.glowClass} blur-2xl opacity-65 group-hover:opacity-100 transition-opacity duration-300`}
                    />
                  </div>

                  <div className="relative z-10 w-full -mt-12 sm:-mt-14 mb-1.5 h-36 sm:h-40 flex items-end justify-center pointer-events-none">
                    <motion.img
                      layout="position"
                      src={box.image}
                      alt={box.label}
                      referrerPolicy="no-referrer"
                      animate={
                        shouldReduceMotion
                          ? undefined
                          : { y: [0, -4, 0] }
                      }
                      transition={
                        shouldReduceMotion
                          ? undefined
                          : {
                              y: {
                                duration: 3.2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: index * 0.4,
                              },
                            }
                      }
                      className="max-h-full max-w-full w-auto h-auto object-contain select-none drop-shadow-[0_14px_22px_rgba(0,0,0,0.5)] group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>

                  <motion.div
                    layout="position"
                    className="relative z-10 w-full pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 px-1"
                  >
                    <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-[#D4FF58] transition-colors truncate">
                      {box.label}
                    </span>
                    <span className="w-7 h-7 rounded-md bg-white/5 text-[#C9C5D8] group-hover:bg-[#D4FF58] group-hover:text-[#171525] flex items-center justify-center transition-colors shrink-0">
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </motion.div>
                </motion.button>
              ))}
            </div>
          ) : (
            /* Unpacked State: Other compact box glides left, clicked box goes up above its unpacked details */
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start pt-8">
              {/* Left Rail: Other compact box docked to the left */}
              <div className="md:col-span-4 lg:col-span-3 grid grid-cols-1 gap-y-10 order-2 md:order-1 pt-8 md:pt-0 max-w-[230px] mx-auto w-full md:max-w-none">
                {inactiveBoxes.map((box) => (
                  <motion.button
                    key={box.id}
                    id={box.id}
                    layoutId={`showcase-box-${box.id}`}
                    type="button"
                    onClick={() => handleToggleBox(box.id)}
                    aria-expanded={false}
                    aria-controls="dossier-panel"
                    whileHover={shouldReduceMotion ? undefined : { x: 4 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    transition={{ layout: layoutTransition }}
                    className="group relative scroll-mt-24 w-full rounded-2xl border border-white/12 bg-[#1E1B30]/90 hover:border-[#9D70FF]/70 hover:bg-[#231F3A] px-3 pb-2.5 pt-0 flex flex-col items-center justify-end text-center transition-colors cursor-pointer overflow-visible"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
                    >
                      <div
                        className={`absolute inset-x-4 -top-2 h-20 rounded-full bg-radial ${box.glowClass} blur-2xl opacity-50 group-hover:opacity-95 transition-opacity`}
                      />
                    </div>

                    <div className="relative z-10 w-full -mt-8 sm:-mt-9 mb-1 h-24 sm:h-28 flex items-end justify-center pointer-events-none">
                      <motion.img
                        layout="position"
                        src={box.image}
                        alt={box.label}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full w-auto h-auto object-contain select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>

                    <motion.div
                      layout="position"
                      className="relative z-10 w-full pt-2 border-t border-white/10 flex items-center justify-between gap-2 px-1"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-white group-hover:text-[#D4FF58] transition-colors truncate">
                        {box.label}
                      </span>
                      <ChevronDown className="w-4 h-4 text-[#A49FB8] group-hover:text-[#D4FF58] shrink-0" />
                    </motion.div>
                  </motion.button>
                ))}
              </div>

              {/* Right/Main Stage: Active box smoothly rises to top & opens contents right below */}
              <div className="md:col-span-8 lg:col-span-9 order-1 md:order-2 space-y-4 min-w-0">
                {/* Active Box Header — lifted smoothly above its details with 1/3 pop-out logo */}
                <motion.button
                  key={activeBoxMeta.id}
                  id={activeBoxMeta.id}
                  layoutId={`showcase-box-${activeBoxMeta.id}`}
                  type="button"
                  onClick={() => setActiveBox(null)}
                  aria-expanded={true}
                  aria-controls="dossier-panel"
                  transition={{ layout: layoutTransition }}
                  className="group relative scroll-mt-24 w-full rounded-2xl border border-[#D4FF58] bg-[#231F3A] shadow-[0_16px_38px_rgba(212,255,88,0.14)] px-4 sm:px-5 pb-3 pt-2 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 cursor-pointer overflow-visible"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
                  >
                    <div
                      className={`absolute inset-y-0 left-0 w-64 bg-radial ${activeBoxMeta.glowClass} blur-2xl opacity-90`}
                    />
                  </div>

                  <div className="relative z-10 flex items-center gap-4 min-w-0">
                    <motion.img
                      layout="position"
                      src={activeBoxMeta.image}
                      alt={activeBoxMeta.label}
                      referrerPolicy="no-referrer"
                      className="-mt-7 sm:-mt-8 h-24 sm:h-28 w-auto object-contain select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] shrink-0"
                    />
                    <motion.div layout="position" className="text-left min-w-0">
                      <span className="block text-xs font-semibold text-[#D4FF58] mb-0.5">
                        {t.boxes.kicker}
                      </span>
                      <span className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight block truncate">
                        {activeBoxMeta.label}
                      </span>
                    </motion.div>
                  </div>

                  <motion.span
                    layout="position"
                    className="relative z-10 h-9 px-3.5 rounded-lg bg-[#D4FF58] text-[#171525] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 group-hover:brightness-95 transition"
                  >
                    <span>{t.boxes.packBack}</span>
                    <X className="w-3.5 h-3.5" />
                  </motion.span>
                </motion.button>

                {/* Unpacked Box Contents — smoothly repacks previous box before opening next */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeBox}
                    id="dossier-panel"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0, y: -14, scale: 0.97 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, height: 'auto', y: 0, scale: 1 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0, y: -14, scale: 0.97 }
                    }
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-2xl border border-white/15 bg-[#1B182C] shadow-2xl overflow-hidden">
                      {/* Box 1 Content: About Me */}
                      {activeBox === 'about' && (
                        <div className="p-5 sm:p-8 bg-[#F5F3F7] text-[#171525]">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
                            <div className="lg:col-span-5">
                              <div className="h-full min-h-[280px] max-h-[420px] rounded-2xl overflow-hidden bg-[#171525] border border-[#171525]/10 shadow-lg">
                                {!photoError && resolvedPhotoUrl ? (
                                  <img
                                    src={resolvedPhotoUrl}
                                    alt={`${profile.name} — ${profile.title}`}
                                    referrerPolicy="no-referrer"
                                    onError={() => setPhotoError(true)}
                                    className="w-full h-full object-cover object-top"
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
                            </div>

                            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-[#6E42D9] mb-2">
                                  {t.about.kicker}
                                </p>
                                <h3
                                  style={{ textWrap: 'balance' }}
                                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#171525] tracking-tight leading-[1.12] mb-3.5"
                                >
                                  {t.about.headline}
                                </h3>
                                <p className="text-sm sm:text-base text-[#36324A] leading-relaxed">
                                  {bioText}
                                </p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#171525]/12">
                                <div>
                                  <p className="text-xs font-bold text-[#6E42D9] mb-1">
                                    {t.about.experienceLabel}
                                  </p>
                                  <p className="text-sm font-semibold text-[#171525]">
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
                                  className="inline-flex items-center gap-2.5 h-11 px-6 rounded-lg bg-[#171525] text-[#D4FF58] font-bold text-sm hover:bg-[#242038] transition-colors whitespace-nowrap"
                                >
                                  <span>{t.about.cta}</span>
                                  <ArrowRight className="w-4 h-4" />
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Box 2 Content: Skills & Software Expertise */}
                      {activeBox === 'skills' && (
                        <div className="p-5 sm:p-8 space-y-8">
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-1.5">
                              {t.skills.kicker}
                            </p>
                            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                              {t.skills.title}
                            </h3>
                            <p className="mt-1.5 text-sm sm:text-base text-[#A49FB8]">
                              {t.skills.subtitle}
                            </p>
                          </div>

                          <div>
                            <h4 className="font-display text-base font-bold text-white mb-4">
                              {t.skills.disciplines}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {disciplines.map((item) => {
                                const Icon = ICON_MAP[item.iconName || 'Film'] || Film;
                                const title =
                                  lang === 'bn' && item.nameBn ? item.nameBn : item.name;
                                return (
                                  <div
                                    key={item.id}
                                    className="rounded-xl bg-[#1E1B30] border border-white/10 p-4 hover:border-[#9D70FF]/50 transition-colors"
                                  >
                                    <div className="flex items-center justify-between mb-2.5">
                                      <Icon className="w-5 h-5 text-[#D4FF58]" />
                                      {item.level && (
                                        <span className="text-xs text-[#9D70FF] font-medium">
                                          {item.level}
                                        </span>
                                      )}
                                    </div>
                                    <h5 className="font-display text-base font-bold text-white mb-1">
                                      {title}
                                    </h5>
                                    {item.description && (
                                      <p className="text-xs text-[#A49FB8] leading-relaxed">
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-display text-base font-bold text-white mb-4">
                              {t.skills.software}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {softwareList.map((sw) => {
                                const Icon =
                                  ICON_MAP[sw.iconName || 'Clapperboard'] ||
                                  Clapperboard;
                                const title =
                                  lang === 'bn' && sw.nameBn ? sw.nameBn : sw.name;
                                return (
                                  <div
                                    key={sw.id}
                                    className="rounded-xl bg-[#141221] border border-white/10 p-4 flex flex-col justify-between gap-2.5 hover:border-[#D4FF58]/40 transition-colors"
                                  >
                                    <div>
                                      <div className="flex items-center justify-between mb-2.5">
                                        <Icon className="w-5 h-5 text-[#9D70FF]" />
                                      </div>
                                      <h5 className="font-display text-base font-bold text-white">
                                        {title}
                                      </h5>
                                      {sw.level && (
                                        <p className="text-xs text-[#D4FF58] mt-1 font-medium">
                                          {sw.level}
                                        </p>
                                      )}
                                    </div>
                                    {sw.description && (
                                      <p className="text-xs text-[#A49FB8] leading-relaxed">
                                        {sw.description}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </LayoutGroup>
      </div>
    </section>
  );
}
