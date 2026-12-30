import { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Tv } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import type { Project } from '../types/portfolio';
import type { ActiveVideoItem } from './VideoLightbox';

interface YouTubeShowcaseProps {
  projects: Project[];
  onSelectProject: (video: ActiveVideoItem) => void;
}

export function YouTubeShowcase({
  projects,
  onSelectProject,
}: YouTubeShowcaseProps) {
  const { lang, t } = useLanguage();
  const [broken, setBroken] = useState<Record<string, boolean>>({});

  const youtubeProjects = projects.filter(
    (p) => p.published && (p.category === 'YouTube Videos' || p.videoProvider === 'youtube'),
  );

  if (youtubeProjects.length === 0) return null;

  return (
    <section id="youtube" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#9D70FF] mb-2">
              {t.youtube.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.youtube.title}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A49FB8] max-w-md">
            {t.youtube.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {youtubeProjects.map((project, idx) => {
            const displayTitle = lang === 'bn' && project.titleBn ? project.titleBn : project.title;
            const displayDesc = lang === 'bn' && project.descriptionBn ? project.descriptionBn : project.description;

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="group rounded-2xl bg-[#1E1B30] border border-white/10 overflow-hidden hover:border-[#D4FF58]/50 transition-colors"
              >
                <button
                  type="button"
                  onClick={() =>
                    onSelectProject({
                      title: displayTitle,
                      description: displayDesc,
                      category: project.category,
                      duration: project.duration,
                      videoUrl: project.videoUrl,
                      videoProvider: project.videoProvider,
                      thumbnailUrl: project.thumbnailUrl,
                      aspectRatio: '16:9',
                    })
                  }
                  className="relative aspect-video w-full bg-[#12101E] overflow-hidden block cursor-pointer"
                >
                  {!broken[project.id] && project.thumbnailUrl ? (
                    <img
                      src={assetUrl(project.thumbnailUrl)}
                      alt={displayTitle}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBroken((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#181529]">
                      <Tv className="w-10 h-10 text-[#9D70FF]" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-14 h-14 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </span>
                  </div>
                </button>

                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A49FB8] mb-2">
                    <span className="text-[#D4FF58] font-semibold">
                      {project.category}
                    </span>
                    {project.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{project.duration}</span>
                      </>
                    )}
                    {project.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9D70FF] font-semibold">
                          {t.works.featured}
                        </span>
                      </>
                    )}
                    {project.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#FF704D]">{t.works.sampleNote}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mb-2">
                    {displayTitle}
                  </h3>
                  <p className="text-sm text-[#C9C5D8] leading-relaxed">
                    {displayDesc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
