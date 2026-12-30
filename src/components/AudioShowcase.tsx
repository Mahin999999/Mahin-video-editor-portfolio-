import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Volume2, VolumeX, Disc } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';

export function AudioShowcase() {
  const { lang } = useLanguage();
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<Record<number, number>>({});
  const [duration, setDuration] = useState<Record<number, number>>({});
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);

  const tracks = [
    {
      id: 1,
      title: lang === 'bn' ? 'আল-আকসা আদর্শ একাডেমি ভর্তি প্রচারণা' : 'Al-Aqsa Adarsha Academy Admission Promo',
      description: lang === 'bn'
        ? 'খানবাড়ি ডাঙ্গা, তারাগঞ্জ, রংপুরের আল-আকসা আদর্শ একাডেমি এন্ড মহিলা মাদ্রাসার ভর্তি বিজ্ঞাপন অডিও ও জিঙ্গেল।'
        : 'Admission audio promo and jingle for Al-Aqsa Adarsha Academy & Mahila Madrasa, Khanbari Danga, Rangpur.',
      audioUrl: '/assets/aistudio/lv_0_20261217164818_891ef012.mp3',
      posterUrl: '/assets/aistudio/1798611496640_9ea68bbf.jpg',
      category: lang === 'bn' ? 'ভর্তি প্রচারণা' : 'Admission Promo',
    },
    {
      id: 2,
      title: lang === 'bn' ? 'চিলাপাক ফুটবল খেলার মহোৎসব প্রোমো' : 'Chilapak Football Festival Promo',
      description: lang === 'bn'
        ? 'চিলাপাক বালাপাড়া যুব সমাজ কর্তৃক আয়োজিত বিশাল ফুটবল খেলার মহোৎসবের অফিসিয়াল অডিও ঘোষণা ও প্রোমো।'
        : 'Official match announcement and audio promo for the grand football festival organized by Chilapak Balapara Youth Society.',
      audioUrl: '/assets/aistudio/lv_0_20261227202026_dc81b44c.mp3',
      posterUrl: '/assets/aistudio/1798611522874_de0b288d.jpg',
      category: lang === 'bn' ? 'টুর্নামেন্ট প্রোমো' : 'Tournament Promo',
    },
    {
      id: 3,
      title: lang === 'bn' ? '৫ নং সয়ার ইউনিয়ন নির্বাচনী প্রচারণা' : 'Ward 9 Union Parishad Campaign Promo',
      description: lang === 'bn'
        ? 'আসন্ন ৫ নং সয়ার ইউনিয়ন পরিষদ নির্বাচনে ৯ নং ওয়ার্ডের মেম্বার পদপ্রার্থী মোঃ রাশিদুল ইসলামের নির্বাচনী অডিও প্রোমো।'
        : 'Official election campaign audio spot for Md. Rashidul Islam, Member candidate for Ward 9, 5 No. Soyar Union Parishad.',
      audioUrl: '/assets/aistudio/lv_0_20261230194630_a4de23d0.mp3',
      posterUrl: '/assets/aistudio/1798638307181_c0256ec3.jpg',
      category: lang === 'bn' ? 'নির্বাচনী প্রোমো' : 'Campaign Promo',
    },
  ];

  useEffect(() => {
    return () => {
      audioRefs.current.forEach((audio) => {
        if (audio) {
          audio.pause();
        }
      });
    };
  }, []);

  const togglePlay = (index: number) => {
    const currentAudio = audioRefs.current[index];
    if (!currentAudio) return;

    if (playingIndex === index) {
      if (currentAudio.paused) {
        currentAudio.play().catch(() => {});
      } else {
        currentAudio.pause();
        setPlayingIndex(null);
      }
    } else {
      audioRefs.current.forEach((audio, idx) => {
        if (audio && idx !== index) {
          audio.pause();
        }
      });

      currentAudio.play().then(() => {
        setPlayingIndex(index);
      }).catch(() => {});
    }
  };

  const handleTimeUpdate = (index: number) => {
    const audio = audioRefs.current[index];
    if (audio) {
      setCurrentTime((prev) => ({ ...prev, [index]: audio.currentTime }));
    }
  };

  const handleLoadedMetadata = (index: number) => {
    const audio = audioRefs.current[index];
    if (audio) {
      setDuration((prev) => ({ ...prev, [index]: audio.duration }));
    }
  };

  const handleEnded = (index: number) => {
    setPlayingIndex(null);
    setCurrentTime((prev) => ({ ...prev, [index]: 0 }));
  };

  const handleSeek = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRefs.current[index];
    const val = parseFloat(e.target.value);
    if (audio) {
      audio.currentTime = val;
      setCurrentTime((prev) => ({ ...prev, [index]: val }));
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <section
      id="audio-showcase"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#141221]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2 uppercase tracking-wider">
              {lang === 'bn' ? 'সাউন্ড ও অডিও প্রোডাকশন' : 'Sound & Audio Production'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {lang === 'bn' ? 'অডিও শোকেস ও পোস্টার' : 'Exclusive Audio Releases'}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A49FB8] max-w-md">
            {lang === 'bn'
              ? 'কাস্টম মিউজিক অ্যান্থেম, ভয়েস প্রোডাকশন এবং প্রচারণামূলক অডিও প্রজেক্ট।'
              : 'Immersive event anthems, voice production, and campaign sound design projects.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tracks.map((track, idx) => {
            const isPlaying = playingIndex === idx;
            const current = currentTime[idx] || 0;
            const total = duration[idx] || 0;

            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="group relative rounded-2xl bg-[#1E1B30] border border-white/10 p-4 sm:p-5 hover:border-[#D4FF58]/40 transition-all duration-300 flex flex-col justify-between gap-4 shadow-lg overflow-hidden"
              >
                {isPlaying && (
                  <div className="absolute -right-12 -top-12 w-32 h-32 bg-[#D4FF58]/10 rounded-full blur-2xl pointer-events-none" />
                )}

                <audio
                  ref={(el) => { audioRefs.current[idx] = el; }}
                  src={assetUrl(track.audioUrl)}
                  onTimeUpdate={() => handleTimeUpdate(idx)}
                  onLoadedMetadata={() => handleLoadedMetadata(idx)}
                  onEnded={() => handleEnded(idx)}
                  muted={isMuted}
                />

                <div className="flex items-start gap-4">
                  {/* Bigger Square Thumbnail with Rounded Corners and NO Play/Pause Button Overlay */}
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#12101E] border border-white/15 shrink-0 shadow-md">
                    <img
                      src={assetUrl(track.posterUrl)}
                      alt={track.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-semibold text-[#9D70FF] px-2 py-0.5 rounded-full bg-[#9D70FF]/10 border border-[#9D70FF]/20 inline-flex items-center gap-1 truncate">
                        <Disc className="w-3 h-3 shrink-0" />
                        <span className="truncate">{track.category}</span>
                      </span>
                      <span className="text-[11px] font-mono text-[#A49FB8] shrink-0 tabular-nums">
                        {formatTime(current)} / {formatTime(total || 0)}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug line-clamp-2 mb-1">
                      {track.title}
                    </h3>
                    <p className="text-xs text-[#C9C5D8] leading-relaxed line-clamp-3">
                      {track.description}
                    </p>
                  </div>
                </div>

                {/* Scrubber and Controls */}
                <div className="space-y-2.5 pt-1">
                  <div className="relative flex items-center">
                    <input
                      type="range"
                      min={0}
                      max={total || 100}
                      value={current}
                      onChange={(e) => handleSeek(idx, e)}
                      aria-label={`Seek ${track.title}`}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4FF58] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => togglePlay(idx)}
                      className={`h-8 px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                        isPlaying
                          ? 'bg-[#D4FF58] text-[#171525]'
                          : 'bg-white/10 text-[#D4FF58] hover:bg-[#D4FF58] hover:text-[#171525]'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>{lang === 'bn' ? 'বিরতি দিন' : 'Pause'}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{lang === 'bn' ? 'অডিও শুনুন' : 'Play'}</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      {isPlaying && (
                        <span className="flex items-end gap-0.5 h-2.5">
                          <span className="w-0.5 bg-[#D4FF58] animate-bounce rounded-full h-full" style={{ animationDuration: '0.6s' }} />
                          <span className="w-0.5 bg-[#D4FF58] animate-bounce rounded-full h-2/3" style={{ animationDuration: '0.4s' }} />
                          <span className="w-0.5 bg-[#D4FF58] animate-bounce rounded-full h-4/5" style={{ animationDuration: '0.5s' }} />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-[#A49FB8] hover:text-white transition-colors p-1 cursor-pointer"
                        title={isMuted ? 'Unmute' : 'Mute'}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-red-400" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
