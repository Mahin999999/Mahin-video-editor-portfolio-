import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Smartphone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import type { Project } from '../types/portfolio';
import type { ActiveVideoItem } from './VideoLightbox';

interface ReelsShowcaseProps {
  projects: Project[];
  onSelectProject: (video: ActiveVideoItem) => void;
}

export function ReelsShowcase({
  projects,
  onSelectProject,
}: ReelsShowcaseProps) {
  const { lang, t } = useLanguage();
  const [broken, setBroken] = useState<Record<string, boolean>>({});

  const reelProjects = projects.filter(
    (p) => p.published && (p.category === 'Reels & Shorts' || p.aspectRatio === '9:16'),
  );

  if (reelProjects.length === 0) return null;

  return (
    <section
      id="reels"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#141221]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#FF704D] mb-2">
              {t.reels.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.reels.title}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A49FB8] max-w-md">
            {t.reels.subtitle}
          </p>
        </div>

        {reelProjects.length === 1 ? (
          (() => {
            const reel = reelProjects[0];
            const displayTitle = lang === 'bn' && reel.titleBn ? reel.titleBn : reel.title;
            const displayDesc = lang === 'bn' && reel.descriptionBn ? reel.descriptionBn : reel.description;

            return (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center rounded-2xl bg-[#1E1B30] border border-white/10 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto"
              >
                <div className="md:col-span-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProject({
                        title: displayTitle,
                        description: displayDesc,
                        category: reel.category,
                        duration: reel.duration,
                        videoUrl: reel.videoUrl,
                        videoProvider: reel.videoProvider,
                        thumbnailUrl: reel.thumbnailUrl,
                        aspectRatio: '9:16',
                      })
                    }
                    className="group relative aspect-[9/16] w-full max-w-[260px] sm:max-w-[280px] rounded-2xl overflow-hidden bg-[#12101E] border border-white/10 text-left hover:border-[#D4FF58]/60 transition-colors cursor-pointer"
                  >
                    {!broken[reel.id] && reel.thumbnailUrl ? (
                      <img
                        src={assetUrl(reel.thumbnailUrl)}
                        alt={displayTitle}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBroken((prev) => ({ ...prev, [reel.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#231F3A] to-[#131120]">
                        <Smartphone className="w-8 h-8 text-[#9D70FF]" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </button>
                </div>

                <div className="md:col-span-7 flex flex-col justify-center gap-4 text-center md:text-left px-1 sm:px-2">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs text-[#A49FB8]">
                    <span className="inline-flex items-center gap-1.5 text-[#FF704D] font-semibold">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{reel.category}</span>
                    </span>
                    {reel.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#D4FF58]">
                          {reel.duration}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {displayTitle}
                  </h3>
                  {displayDesc && (
                    <p className="text-sm sm:text-base text-[#C9C5D8] leading-relaxed">
                      {displayDesc}
                    </p>
                  )}
                  <div className="pt-1 flex justify-center md:justify-start">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectProject({
                          title: displayTitle,
                          description: displayDesc,
                          category: reel.category,
                          duration: reel.duration,
                          videoUrl: reel.videoUrl,
                          videoProvider: reel.videoProvider,
                          thumbnailUrl: reel.thumbnailUrl,
                          aspectRatio: '9:16',
                        })
                      }
                      className="h-11 px-6 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center gap-2 hover:brightness-95 transition cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t.works.watchProject}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })()
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {reelProjects.map((reel, idx) => {
              const displayTitle = lang === 'bn' && reel.titleBn ? reel.titleBn : reel.title;
              const displayDesc = lang === 'bn' && reel.descriptionBn ? reel.descriptionBn : reel.description;

              return (
                <motion.button
                  key={reel.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  onClick={() =>
                    onSelectProject({
                      title: displayTitle,
                      description: displayDesc,
                      category: reel.category,
                      duration: reel.duration,
                      videoUrl: reel.videoUrl,
                      videoProvider: reel.videoProvider,
                      thumbnailUrl: reel.thumbnailUrl,
                      aspectRatio: '9:16',
                    })
                  }
                  className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-[#1E1B30] border border-white/10 text-left hover:border-[#D4FF58]/60 transition-colors cursor-pointer"
                >
                  {!broken[reel.id] && reel.thumbnailUrl ? (
                    <img
                      src={assetUrl(reel.thumbnailUrl)}
                      alt={displayTitle}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBroken((prev) => ({ ...prev, [reel.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#231F3A] to-[#131120]">
                      <Smartphone className="w-8 h-8 text-[#9D70FF]" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-4">
                    <div className="flex items-center gap-2 text-[11px] text-[#C9C5D8] mb-1">
                      {reel.duration && (
                        <span className="font-mono tabular-nums text-[#D4FF58]">
                          {reel.duration}
                        </span>
                      )}
                      {reel.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#FF704D]">{t.works.sampleNote}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white line-clamp-2">
                      {displayTitle}
                    </h3>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
