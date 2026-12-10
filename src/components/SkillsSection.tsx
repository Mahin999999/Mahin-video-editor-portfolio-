import { useState } from 'react';
import {
  Aperture,
  ChevronDown,
  Clapperboard,
  Film,
  Image as ImageIcon,
  Layers,
  Scissors,
  Sliders,
  Smartphone,
  Volume2,
  Wand2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import type { Skill } from '../types/portfolio';

interface SkillsSectionProps {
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

export function SkillsSection({ skills }: SkillsSectionProps) {
  const { lang, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const publishedSkills = skills.filter((s) => s.published);
  const disciplines = publishedSkills.filter((s) => s.type === 'skill');
  const softwareList = publishedSkills.filter((s) => s.type === 'software');

  return (
    <section
      id="skills"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.skills.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.skills.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#A49FB8]">
              {t.skills.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="skills-panel"
            className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-xl bg-[#1E1B30] border border-[#D4FF58]/45 hover:bg-[#D4FF58] hover:text-[#171525] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isOpen ? t.skills.hideSkills : t.skills.seeSkills}</span>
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
              id="skills-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="pt-12">
                {/* Editing Disciplines */}
                <div className="mb-14">
                  <h3 className="font-display text-lg font-bold text-white mb-5">
                    {t.skills.disciplines}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {disciplines.map((item, idx) => {
                      const Icon = ICON_MAP[item.iconName || 'Film'] || Film;
                      const title =
                        lang === 'bn' && item.nameBn ? item.nameBn : item.name;
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.04 }}
                          className="rounded-xl bg-[#1E1B30] border border-white/10 p-5 hover:border-[#9D70FF]/50 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <Icon className="w-5 h-5 text-[#D4FF58]" />
                            {item.level && (
                              <span className="text-xs text-[#9D70FF] font-medium">
                                {item.level}
                              </span>
                            )}
                          </div>
                          <h4 className="font-display text-base font-bold text-white mb-1.5">
                            {title}
                          </h4>
                          {item.description && (
                            <p className="text-xs text-[#A49FB8] leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Software Stack */}
                <div>
                  <h3 className="font-display text-lg font-bold text-white mb-5">
                    {t.skills.software}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {softwareList.map((sw, idx) => {
                      const Icon =
                        ICON_MAP[sw.iconName || 'Clapperboard'] || Clapperboard;
                      const title =
                        lang === 'bn' && sw.nameBn ? sw.nameBn : sw.name;
                      return (
                        <motion.div
                          key={sw.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.04 }}
                          className="rounded-xl bg-[#141221] border border-white/10 p-5 flex flex-col justify-between gap-3 hover:border-[#D4FF58]/40 transition-colors"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <Icon className="w-5 h-5 text-[#9D70FF]" />
                            </div>
                            <h4 className="font-display text-base font-bold text-white">
                              {title}
                            </h4>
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
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
