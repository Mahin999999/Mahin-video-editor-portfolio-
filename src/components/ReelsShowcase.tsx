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
  const { t } = useLanguage();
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

        {/* 9:16 Vertical Gallery: loads lightweight thumbnail posters only until clicked */}
        <div
          className={`grid gap-4 sm:gap-6 ${
            reelProjects.length === 1
              ? 'grid-cols-1 max-w-[300px] sm:max-w-[320px]'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
          }`}
        >
          {reelProjects.map((reel, idx) => (
            <motion.button
              key={reel.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
              onClick={() =>
                onSelectProject({
                  title: reel.title,
                  description: reel.description,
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
                  alt={reel.title}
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
                  {reel.title}
                </h3>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
