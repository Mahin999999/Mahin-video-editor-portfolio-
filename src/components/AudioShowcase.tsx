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
      title: lang === 'bn' ? 'চিলাপাক ফুটবল টুর্নামেন্ট অ্যান্থেম' : 'Chilapak Football Tournament Anthem',
      description: lang === 'bn' 
        ? 'চিলাপাক বালাপাড়া যুব সমাজ আয়োজিত বিশাল ফুটবল টুর্নামেন্টের অফিসিয়াল অডিও অ্যান্থেম ও প্রোমো।' 
        : 'Official audio anthem and promo for the grand football tournament organized by Chilapak Balapara Youth Society.',
      audioUrl: '/assets/aistudio/lv_0_20261217164818_891ef012.mp3',
      posterUrl: '/assets/aistudio/1798611496640_9ea68bbf.jpg',
      category: lang === 'bn' ? 'টুর্নামেন্ট অ্যান্থেম' : 'Tournament Anthem',
    },
    {
      id: 2,
      title: lang === 'bn' ? 'মাহিন স্টুডিও সাউন্ড ও ভয়েস প্রোডাকশন' : 'Mahin Studio Sound & Voice Production',
      description: lang === 'bn'
        ? 'পেশাদার অডিও এডিটিং, ভয়েস মিক্সিং এবং সিনেমাটিক সাউন্ডস্কেপ ডিজাইন।'
        : 'Professional audio editing, voice mixing, and cinematic soundscape production.',
      audioUrl: '/assets/aistudio/lv_0_20261227202026_dc81b44c.mp3',
      posterUrl: '/assets/aistudio/1798611522874_de0b288d.jpg',
      category: lang === 'bn' ? 'সাউন্ড ডিজাইন' : 'Sound Design & Voice',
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
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#141221]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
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
              ? 'কাস্টম মিউজিক অ্যান্থেম, সাউন্ড ডিজাইন এবং প্রোডাকশন প্রজেক্টগুলোর অডিও ও পোস্টার।'
              : 'Immersive event anthems, voice production, and sound design projects featuring custom cover art.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {tracks.map((track, idx) => {
            const isPlaying = playingIndex === idx;
            const current = currentTime[idx] || 0;
            const total = duration[idx] || 0;

            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="group relative rounded-3xl bg-[#1E1B30] border border-white/10 p-6 sm:p-8 hover:border-[#D4FF58]/40 transition-all duration-300 flex flex-col sm:flex-row gap-6 items-center shadow-xl overflow-hidden"
              >
                {isPlaying && (
                  <div className="absolute -right-20 -top-20 w-48 h-48 bg-[#D4FF58]/10 rounded-full blur-3xl pointer-events-none" />
                )}

                <audio
                  ref={(el) => { audioRefs.current[idx] = el; }}
                  src={assetUrl(track.audioUrl)}
                  onTimeUpdate={() => handleTimeUpdate(idx)}
                  onLoadedMetadata={() => handleLoadedMetadata(idx)}
                  onEnded={() => handleEnded(idx)}
                  muted={isMuted}
                />

                <div className="relative w-full sm:w-48 aspect-square rounded-2xl overflow-hidden bg-[#12101E] border border-white/15 flex-shrink-0 shadow-lg group-hover:scale-[1.02] transition-transform duration-300">
                  <img
                    src={assetUrl(track.posterUrl)}
                    alt={track.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors" />

                  <button
                    type="button"
                    onClick={() => togglePlay(idx)}
                    className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    <span className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-transform duration-200 ${
                      isPlaying ? 'bg-[#D4FF58] text-[#171525] scale-105 ring-4 ring-[#D4FF58]/30' : 'bg-white/90 text-[#171525] hover:scale-110 hover:bg-[#D4FF58]'
                    }`}>
                      {isPlaying ? (
                        <Pause className="w-6 h-6 fill-current" />
                      ) : (
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      )}
                    </span>
                  </button>

                  {isPlaying && (
                    <div className="absolute top-3 left-3 bg-[#171525]/85 backdrop-blur-md px-2.5 py-1 rounded-full border border-[#D4FF58]/40 flex items-center gap-1.5">
                      <span className="flex items-end gap-0.5 h-3">
                        <span className="w-1 bg-[#D4FF58] animate-bounce rounded-full h-full" style={{ animationDuration: '0.6s' }} />
                        <span className="w-1 bg-[#D4FF58] animate-bounce rounded-full h-2/3" style={{ animationDuration: '0.4s' }} />
                        <span className="w-1 bg-[#D4FF58] animate-bounce rounded-full h-4/5" style={{ animationDuration: '0.5s' }} />
                      </span>
                      <span className="text-[10px] font-mono text-[#D4FF58] font-bold">LIVE</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-[#9D70FF] px-2.5 py-0.5 rounded-full bg-[#9D70FF]/10 border border-[#9D70FF]/20 inline-flex items-center gap-1.5">
                        <Disc className="w-3.5 h-3.5 animate-spin-slow" />
                        <span>{track.category}</span>
                      </span>
                      <span className="text-xs font-mono text-[#A49FB8]">
                        {formatTime(current)} / {formatTime(total || 0)}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2 leading-snug">
                      {track.title}
                    </h3>
                    <p className="text-sm text-[#C9C5D8] leading-relaxed mb-4 line-clamp-2">
                      {track.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="relative group/slider flex items-center">
                      <input
                        type="range"
                        min={0}
                        max={total || 100}
                        value={current}
                        onChange={(e) => handleSeek(idx, e)}
                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4FF58] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => togglePlay(idx)}
                        className="text-xs font-bold text-[#D4FF58] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>{lang === 'bn' ? 'বিরতি দিন' : 'Pause Track'}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{lang === 'bn' ? 'অডিও শুনুন' : 'Play Track'}</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setIsMuted(!isMuted)}
                          className="text-[#A49FB8] hover:text-white transition-colors p-1"
                          title={isMuted ? 'Unmute' : 'Mute'}
                        >
                          {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                      </div>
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
