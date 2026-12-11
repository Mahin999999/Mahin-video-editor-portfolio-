import { useState } from 'react';
import { motion } from 'motion/react';
import { Layers, Play, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import { MOTION_GRAPHICS_IMAGE } from '../lib/defaults';
import type { Project } from '../types/portfolio';
import type { ActiveVideoItem } from './VideoLightbox';

interface MotionGraphicsSectionProps {
  projects: Project[];
  onSelectProject: (video: ActiveVideoItem) => void;
}

export function MotionGraphicsSection({
  projects,
  onSelectProject,
}: MotionGraphicsSectionProps) {
  const { lang, t } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const motionProjects = projects.filter(
    (p) => p.published && p.category === 'Motion Graphics',
  );
  const leadMotion = motionProjects[0];

  const capabilities =
    lang === 'bn'
      ? [
          {
            title: 'কাইনেটিক টাইপোগ্রাফি',
            desc: 'গতিশীল টেক্সট অ্যানিমেশন, টাইটেল সিকোয়েন্স এবং ছন্দময় সাবটাইটেল।',
          },
          {
            title: 'লোগো ও ব্র্যান্ড অ্যানিমেশন',
            desc: 'ইউটিউব ও ব্র্যান্ড ভিডিওর জন্য স্মুথ ইন্ট্রো, আউট্রো ও লোগো রিভিল।',
          },
          {
            title: 'ভিজ্যুয়াল ইফেক্টস ও ট্রানজিশন',
            desc: 'কাস্টম মাস্কিং, স্পিড র‍্যাম্প, ক্যামেরা ট্র্যাকিং ও কম্পোজিটিং।',
          },
        ]
      : [
          {
            title: 'Kinetic Typography',
            desc: 'Crisp animated titles, callouts, and rhythm-matched text layers.',
          },
          {
            title: 'Logo Stings & Brand ID',
            desc: 'Smooth vector logo reveals, lower thirds, and modular intros.',
          },
          {
            title: 'VFX & Custom Transitions',
            desc: 'Seamless match-cuts, rotoscoping, speed ramps, and clean compositing.',
          },
        ];

  return (
    <section
      id="motion"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Asymmetrical left editorial column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
                {t.motion.kicker}
              </p>
              <h2
                style={{ textWrap: 'balance' }}
                className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight"
              >
                {t.motion.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#C9C5D8] leading-relaxed">
                {t.motion.subtitle}
              </p>
            </div>

            <div className="divide-y divide-white/10 border-t border-b border-white/10">
              {capabilities.map((cap, idx) => (
                <div key={cap.title} className="py-4 flex items-start gap-4">
                  <span className="font-mono text-xs text-[#9D70FF] pt-1 tabular-nums">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-[#A49FB8] mt-0.5">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right featured motion visual */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 flex flex-col gap-5"
          >
            {leadMotion ? (
              <button
                type="button"
                onClick={() =>
                  onSelectProject({
                    title: leadMotion.title,
                    description: leadMotion.description,
                    category: leadMotion.category,
                    duration: leadMotion.duration,
                    videoUrl: leadMotion.videoUrl,
                    videoProvider: leadMotion.videoProvider,
                    thumbnailUrl: leadMotion.thumbnailUrl,
                    aspectRatio: leadMotion.aspectRatio,
                  })
                }
                className="group relative flex-1 min-h-[280px] rounded-2xl overflow-hidden bg-[#1E1B30] border border-white/10 text-left cursor-pointer"
              >
                {!imgError ? (
                  <img
                    src={
                      leadMotion.thumbnailUrl
                        ? assetUrl(leadMotion.thumbnailUrl)
                        : MOTION_GRAPHICS_IMAGE
                    }
                    alt={leadMotion.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#231F3A] to-[#141222]">
                    <Layers className="w-12 h-12 text-[#D4FF58]" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-110">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>

                <div className="absolute bottom-5 left-6 right-6">
                  <div className="flex items-center gap-2 text-xs text-[#C9C5D8] mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#D4FF58]" />
                    <span>{leadMotion.category}</span>
                    {leadMotion.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {leadMotion.duration}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {leadMotion.title}
                  </h3>
                </div>
              </button>
            ) : (
              <div className="relative flex-1 min-h-[280px] rounded-2xl overflow-hidden bg-[#1E1B30] border border-white/10">
                {!imgError ? (
                  <img
                    src={MOTION_GRAPHICS_IMAGE}
                    alt={t.motion.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#231F3A] to-[#141222]">
                    <Layers className="w-12 h-12 text-[#D4FF58]" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <div className="flex items-center gap-2 text-xs text-[#C9C5D8] mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#D4FF58]" />
                    <span>{t.motion.kicker}</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {t.motion.title}
                  </h3>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
