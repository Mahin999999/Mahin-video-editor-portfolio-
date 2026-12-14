import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ExternalLink, Film, X } from 'lucide-react';
import { resolveVideoSource } from '../lib/video';
import { assetUrl } from '../lib/assets';
import { useLanguage } from '../context/LanguageContext';
import type { AspectRatio, VideoProvider } from '../types/portfolio';

export interface ActiveVideoItem {
  title: string;
  description?: string;
  category?: string;
  duration?: string;
  videoUrl: string;
  videoProvider?: VideoProvider;
  thumbnailUrl?: string;
  aspectRatio?: AspectRatio;
}

interface VideoLightboxProps {
  video: ActiveVideoItem | null;
  onClose: () => void;
}

export function VideoLightbox({ video, onClose }: VideoLightboxProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!video) return;
    setLoading(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [video, onClose]);

  const parsed = video
    ? resolveVideoSource(assetUrl(video.videoUrl), video.videoProvider)
    : null;
  const resolvedPoster = video?.thumbnailUrl ? assetUrl(video.thumbnailUrl) : undefined;
  const isVertical = video?.aspectRatio === '9:16';

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-md p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-h-[92dvh] flex flex-col bg-[#1E1B30] border border-white/15 rounded-2xl overflow-y-auto shadow-2xl ${
              isVertical ? 'max-w-sm' : 'max-w-5xl'
            }`}
          >
            {/* Header bar */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#A49FB8] mb-0.5">
                  {video.category && <span>{video.category}</span>}
                  {video.category && video.duration && <span aria-hidden="true">·</span>}
                  {video.duration && (
                    <span className="font-mono tabular-nums">{video.duration}</span>
                  )}
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-white truncate">
                  {video.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.video.close}
                className="shrink-0 w-10 h-10 rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4FF58]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Player surface */}
            <div
              className={`relative bg-black w-full ${
                isVertical ? 'aspect-[9/16] max-h-[72vh] mx-auto' : 'aspect-video'
              }`}
            >
              {parsed && loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-[#A49FB8] bg-[#131120]">
                  <Film className="w-6 h-6 text-[#D4FF58]" />
                  <span>{t.video.loading}</span>
                </div>
              )}

              {!parsed ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#131120]">
                  <AlertCircle className="w-8 h-8 text-[#FF704D]" />
                  <p className="text-sm text-[#C9C5D8] max-w-sm">{t.video.unsupported}</p>
                </div>
              ) : parsed.type === 'iframe' ? (
                <iframe
                  key={parsed.embedUrl}
                  src={parsed.embedUrl}
                  title={video.title}
                  onLoad={() => setLoading(false)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video
                  key={parsed.embedUrl}
                  poster={resolvedPoster}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={() => setLoading(false)}
                  onLoadedData={() => setLoading(false)}
                  onCanPlay={() => setLoading(false)}
                  onError={() => setLoading(false)}
                  className="w-full h-full object-contain bg-black"
                >
                  {parsed.embedUrl.endsWith('latest_project_web.mp4') && (
                    <source
                      src={assetUrl('/assets/aistudio/latest_project_web.webm')}
                      type="video/webm"
                    />
                  )}
                  <source src={parsed.embedUrl} type="video/mp4" />
                </video>
              )}
            </div>

            {/* Description footer */}
            {(video.description || parsed?.provider === 'googledrive') && (
              <div className="px-5 py-4 border-t border-white/10 bg-[#171525] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {video.description && (
                  <p className="text-sm text-[#C9C5D8] leading-relaxed">
                    {video.description}
                  </p>
                )}
                {parsed?.provider === 'googledrive' && (
                  <a
                    href={video.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4FF58] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{t.video.openExternal}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
