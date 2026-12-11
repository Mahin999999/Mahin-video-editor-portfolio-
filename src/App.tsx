import { useCallback, useEffect, useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { LatestProjectSection } from './components/LatestProjectSection';
import { YouTubeShowcase } from './components/YouTubeShowcase';
import { ReelsShowcase } from './components/ReelsShowcase';
import { MotionGraphicsSection } from './components/MotionGraphicsSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ContactSection } from './components/ContactSection';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';
import { VideoLightbox, type ActiveVideoItem } from './components/VideoLightbox';
import { AdminDashboard } from './components/AdminDashboard';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from './lib/defaults';
import { fetchPublicPortfolioData } from './lib/firestoreData';
import type { Profile, Project, SiteSettings, Skill } from './types/portfolio';

function getBasePrefix(): string {
  const base = import.meta.env.BASE_URL || '/';
  if (base === './' || base === '.' || base === '/') return '';
  return base.replace(/\/+$/, '');
}

function isAdminPath(): boolean {
  const prefix = getBasePrefix();
  const path = window.location.pathname;
  const rel = prefix && path.startsWith(prefix) ? path.slice(prefix.length) : path;
  return rel === '/admin' || rel.startsWith('/admin/');
}

export default function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() => isAdminPath());
  const [projects, setProjects] = useState<Project[]>([]);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [skills, setSkills] = useState<Skill[]>(DEFAULT_SKILLS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [activeVideo, setActiveVideo] = useState<ActiveVideoItem | null>(null);

  const loadPortfolio = useCallback(async () => {
    const data = await fetchPublicPortfolioData();
    setProjects(data.projects);
    setProfile(data.profile);
    setSkills(data.skills);
    setSettings(data.settings);

    if (data.settings.seoTitle) {
      document.title = data.settings.seoTitle;
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    const onPopState = () => setRouteIsAdmin(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (path: '/' | '/admin') => {
    const prefix = getBasePrefix();
    const target = path === '/' ? `${prefix}/` || '/' : `${prefix}${path}`;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRouteIsAdmin(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <LanguageProvider defaultLanguage={settings.defaultLanguage}>
        <CustomCursor />

        {routeIsAdmin ? (
          <AdminDashboard
            onBackToSite={() => navigateTo('/')}
            onDataUpdated={loadPortfolio}
            onPreviewVideo={setActiveVideo}
          />
        ) : (
          <div className="min-h-screen bg-[#171525] text-white flex flex-col">
            <Navbar onNavigateAdmin={() => navigateTo('/admin')} />

            <main className="flex-1">
              <Hero profile={profile} onPlayShowreel={setActiveVideo} />
              <div id="works">
                <LatestProjectSection
                  projects={projects}
                  onSelectProject={setActiveVideo}
                />
                <YouTubeShowcase
                  projects={projects}
                  onSelectProject={setActiveVideo}
                />
                <ReelsShowcase
                  projects={projects}
                  onSelectProject={setActiveVideo}
                />
                <MotionGraphicsSection
                  projects={projects}
                  onSelectProject={setActiveVideo}
                />
              </div>
              <AboutSection profile={profile} />
              <SkillsSection skills={skills} />
              <ContactSection settings={settings} />
            </main>

            <Footer
              profile={profile}
              settings={settings}
              onNavigateAdmin={() => navigateTo('/admin')}
            />

            <WhatsAppButton whatsappNumber={settings.whatsappNumber} />
          </div>
        )}

        <VideoLightbox
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
