import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ExternalLink, Film, Pause, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import { COMMERCIAL_SPOT_IMAGE } from '../lib/defaults';
import { resolveVideoSource } from '../lib/video';
import type { Project } from '../types/portfolio';
import type { ActiveVideoItem } from './VideoLightbox';

interface LatestProjectSectionProps {
  projects: Project[];
  onSelectProject: (video: ActiveVideoItem) => void;
}

export function LatestProjectSection({
  projects,
  onSelectProject,
}: LatestProjectSectionProps) {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [iframeActive, setIframeActive] = useState(false);
  const [fallbackThumb, setFallbackThumb] = useState<Record<string, boolean>>({});

  const realProjects = projects.filter((p) => p.published && !p.isSample);
  if (realProjects.length === 0) return null;

  const leadProject =
    realProjects.find((p) => p.featured) ?? realProjects[0];

  const resolvedLeadSource = resolveVideoSource(
    assetUrl(leadProject.videoUrl),
    leadProject.videoProvider,
  );
  const isDirectVideo = resolvedLeadSource?.type === 'video';
  const resolvedWebmUrl = assetUrl('/assets/aistudio/latest_project_web.webm');
  const hasWebmSibling = Boolean(
    resolvedLeadSource?.embedUrl.endsWith('latest_project_web.mp4'),
  );

  const extraGeneralProjects = realProjects.filter(
    (p) =>
      p.id !== leadProject.id &&
      p.category !== 'YouTube Videos' &&
      p.category !== 'Reels & Shorts' &&
      p.category !== 'Motion Graphics' &&
      p.videoProvider !== 'youtube' &&
      p.aspectRatio !== '9:16',
  );

  const handleToggleLeadPlayback = async () => {
    if (isDirectVideo) {
      const el = videoRef.current;
      if (!el) return;
      if (el.paused) {
        try {
          setVideoError(false);
          await el.play();
        } catch {
          // If unmuted autoplay or decoding fails, retry muted so inline preview still plays
          try {
            el.muted = true;
            await el.play();
          } catch {
            setVideoError(true);
          }
        }
      } else {
        el.pause();
      }
      return;
    }

    setIframeActive(true);
  };

  const leadPoster =
    fallbackThumb[leadProject.id] || !leadProject.thumbnailUrl
      ? COMMERCIAL_SPOT_IMAGE
      : assetUrl(leadProject.thumbnailUrl);

  return (
    <section
      id="latest-project"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.latest.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.latest.title}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A49FB8] max-w-md">
            {t.latest.subtitle}
          </p>
        </div>

        {/* Inline Landing Page Video Player */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-[#1E1B30] border border-white/10 overflow-hidden p-4 sm:p-6 hover:border-[#D4FF58]/40 transition-colors"
        >
          <div className="lg:col-span-7 relative aspect-video w-full rounded-xl bg-black overflow-hidden">
            {isDirectVideo && resolvedLeadSource ? (
              videoError ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#131120]">
                  <AlertCircle className="w-8 h-8 text-[#FF704D]" />
                  <p className="text-sm text-[#C9C5D8] max-w-sm">
                    {t.video.unsupported}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoError(false);
                      videoRef.current?.load();
                    }}
                    className="h-9 px-4 rounded-lg bg-[#D4FF58] text-[#171525] text-xs font-bold cursor-pointer"
                  >
                    Retry Playback
                  </button>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    poster={leadPoster}
                    controls
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-contain bg-black"
                  >
                    {hasWebmSibling && (
                      <source
                        src={resolvedWebmUrl}
                        type="video/webm"
                      />
                    )}
                    <source
                      src={resolvedLeadSource.embedUrl}
                      type="video/mp4"
                    />
                  </video>
                  {!isPlaying && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                      <button
                        type="button"
                        onClick={() => void handleToggleLeadPlayback()}
                        aria-label={t.latest.watchVideo}
                        className="pointer-events-auto group w-16 h-16 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-xl transition-transform duration-200 hover:scale-110 cursor-pointer"
                      >
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </button>
                    </div>
                  )}
                </>
              )
            ) : iframeActive && resolvedLeadSource ? (
              <iframe
                src={resolvedLeadSource.embedUrl}
                title={leadProject.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => void handleToggleLeadPlayback()}
                className="group relative w-full h-full block cursor-pointer"
              >
                <img
                  src={leadPoster}
                  alt={leadProject.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFallbackThumb((prev) => ({
                      ...prev,
                      [leadProject.id]: true,
                    }))
                  }
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-110">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>
              </button>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center gap-5 px-2 sm:px-4 py-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A49FB8]">
              <span className="inline-flex items-center gap-1.5 text-[#D4FF58] font-semibold">
                <Film className="w-3.5 h-3.5" />
                <span>{leadProject.category}</span>
              </span>
              {leadProject.duration && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {leadProject.duration}
                  </span>
                </>
              )}
              {leadProject.videoProvider === 'googledrive' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9D70FF] font-semibold">
                    Google Drive
                  </span>
                </>
              )}
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {leadProject.title}
            </h3>

            {leadProject.description && (
              <p className="text-sm sm:text-base text-[#C9C5D8] leading-relaxed">
                {leadProject.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleToggleLeadPlayback()}
                className="h-11 px-6 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center gap-2 hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                {isDirectVideo && isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>{t.latest.pauseVideo}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t.latest.watchVideo}</span>
                  </>
                )}
              </button>

              {leadProject.videoProvider === 'googledrive' && (
                <a
                  href={leadProject.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-5 rounded-lg border border-white/15 text-[#C9C5D8] hover:text-white hover:border-[#9D70FF] font-semibold text-sm inline-flex items-center gap-2 transition whitespace-nowrap"
                >
                  <span>{t.latest.openDrive}</span>
                  <ExternalLink className="w-4 h-4 text-[#9D70FF]" />
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {extraGeneralProjects.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {extraGeneralProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="group rounded-2xl bg-[#1E1B30] border border-white/10 overflow-hidden hover:border-[#D4FF58]/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() =>
                    onSelectProject({
                      title: project.title,
                      description: project.description,
                      category: project.category,
                      duration: project.duration,
                      videoUrl: project.videoUrl,
                      videoProvider: project.videoProvider,
                      thumbnailUrl: project.thumbnailUrl,
                      aspectRatio: project.aspectRatio,
                    })
                  }
                  className="relative aspect-video w-full bg-[#12101E] overflow-hidden block cursor-pointer"
                >
                  <img
                    src={
                      fallbackThumb[project.id] || !project.thumbnailUrl
                        ? COMMERCIAL_SPOT_IMAGE
                        : assetUrl(project.thumbnailUrl)
                    }
                    alt={project.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFallbackThumb((prev) => ({
                        ...prev,
                        [project.id]: true,
                      }))
                    }
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-14 h-14 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>
                </button>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#A49FB8] mb-1.5">
                    <span className="text-[#D4FF58] font-semibold">
                      {project.category}
                    </span>
                    {project.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {project.duration}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-1">
                    {project.title}
                  </h3>
                  {project.description && (
                    <p className="text-sm text-[#C9C5D8] line-clamp-2">
                      {project.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
