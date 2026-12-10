import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  Film,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { auth, db, signInWithGoogle, signOutAdmin } from '../lib/firebase';
import {
  deleteInquiryAdmin,
  deleteProjectAdmin,
  deleteSampleProjectsAdmin,
  deleteSkillAdmin,
  fetchAllAdminData,
  saveProfileAdmin,
  saveProjectAdmin,
  saveSettingsAdmin,
  saveSkillAdmin,
  seedInitialPortfolioAdmin,
  updateInquiryStatusAdmin,
} from '../lib/firestoreData';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  HERO_BANNER_IMAGE,
  PROFILE_PORTRAIT_IMAGE,
} from '../lib/defaults';
import { slugify } from '../lib/validation';
import { extractGoogleDriveId, getGoogleDriveThumbnailUrl } from '../lib/video';
import type {
  AspectRatio,
  Inquiry,
  InquiryStatus,
  Language,
  Profile,
  Project,
  ProjectCategory,
  SiteSettings,
  Skill,
  VideoProvider,
} from '../types/portfolio';
import type { ActiveVideoItem } from './VideoLightbox';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onDataUpdated: () => void;
  onPreviewVideo: (video: ActiveVideoItem) => void;
}

type AdminTab = 'overview' | 'projects' | 'profile' | 'skills' | 'inquiries' | 'settings';

const PRIMARY_ADMIN_EMAIL = 'itzmahinbabu@gmail.com';

const EMPTY_PROJECT: Omit<Project, 'id'> = {
  title: '',
  slug: '',
  description: '',
  category: 'YouTube Videos',
  videoProvider: 'youtube',
  videoUrl: '',
  thumbnailUrl: HERO_BANNER_IMAGE,
  aspectRatio: '16:9',
  duration: '',
  featured: false,
  published: true,
  isSample: false,
  displayOrder: 1,
};

const EMPTY_SKILL: Omit<Skill, 'id'> = {
  name: '',
  nameBn: '',
  type: 'skill',
  level: '',
  description: '',
  iconName: 'Film',
  displayOrder: 1,
  published: true,
};

export function AdminDashboard({
  onBackToSite,
  onDataUpdated,
  onPreviewVideo,
}: AdminDashboardProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  // Project editor state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectCreatedAt, setEditingProjectCreatedAt] = useState<unknown>(undefined);
  const [projectForm, setProjectForm] = useState<Omit<Project, 'id'>>(EMPTY_PROJECT);

  // Skill editor state
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillForm, setSkillForm] = useState<Omit<Skill, 'id'>>(EMPTY_SKILL);

  // Inquiry filter state
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  const checkAdminAuthorization = useCallback(async (fbUser: FirebaseUser | null) => {
    if (!fbUser) {
      setIsAuthorized(false);
      return false;
    }
    if (!fbUser.emailVerified) {
      setIsAuthorized(false);
      return false;
    }
    if (fbUser.email === PRIMARY_ADMIN_EMAIL) {
      setIsAuthorized(true);
      return true;
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      const allowed = adminSnap.exists();
      setIsAuthorized(allowed);
      return allowed;
    } catch {
      setIsAuthorized(false);
      return false;
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setErrorBanner(null);
    try {
      const data = await fetchAllAdminData();
      setProjects(data.projects);
      setProfile(data.profile);
      setSkills(data.skills);
      setSettings(data.settings);
      setInquiries(data.inquiries);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to load admin records.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      const ok = await checkAdminAuthorization(fbUser);
      setAuthReady(true);
      if (ok) {
        await loadAdminData();
      }
    });
    return unsub;
  }, [checkAdminAuthorization, loadAdminData]);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setErrorBanner(null);
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed.',
      );
    }
  };

  const handleSeedDatabase = async () => {
    setLoadingData(true);
    try {
      await seedInitialPortfolioAdmin();
      await loadAdminData();
      onDataUpdated();
      showToast('Profile, skills, and settings initialized in Firestore.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Initialization failed.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleRemoveAllSamples = async () => {
    const sampleIds = projects.filter((p) => p.isSample).map((p) => p.id);
    if (sampleIds.length === 0) return;
    setLoadingData(true);
    try {
      await deleteSampleProjectsAdmin(sampleIds);
      await loadAdminData();
      onDataUpdated();
      showToast('All demo/sample projects removed from Firestore.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to remove sample projects.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title.trim() || !projectForm.videoUrl.trim()) {
      setErrorBanner('Project title and video URL are required.');
      return;
    }
    try {
      const cleanSlug = projectForm.slug.trim() || slugify(projectForm.title);
      await saveProjectAdmin({
        ...projectForm,
        id: editingProjectId ?? undefined,
        createdAt: editingProjectCreatedAt,
        slug: cleanSlug,
      });
      setEditingProjectId(null);
      setEditingProjectCreatedAt(undefined);
      setProjectForm({ ...EMPTY_PROJECT, displayOrder: projects.length + 1 });
      await loadAdminData();
      onDataUpdated();
      showToast('Project saved.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not save project.');
    }
  };

  const handleEditProject = (p: Project) => {
    setEditingProjectId(p.id);
    setEditingProjectCreatedAt(p.createdAt);
    setProjectForm({
      title: p.title,
      slug: p.slug,
      description: p.description,
      category: p.category,
      videoProvider: p.videoProvider,
      videoUrl: p.videoUrl,
      thumbnailUrl: p.thumbnailUrl,
      aspectRatio: p.aspectRatio,
      duration: p.duration || '',
      featured: p.featured,
      published: p.published,
      isSample: Boolean(p.isSample),
      displayOrder: p.displayOrder,
    });
    setActiveTab('projects');
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await deleteProjectAdmin(id);
      await loadAdminData();
      onDataUpdated();
      showToast('Project removed.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not delete project.');
    }
  };

  const handleToggleProjectFlag = async (
    p: Project,
    field: 'published' | 'featured',
  ) => {
    try {
      await saveProjectAdmin({
        ...p,
        [field]: !p[field],
      });
      await loadAdminData();
      onDataUpdated();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not update project.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveProfileAdmin(profile);
      await loadAdminData();
      onDataUpdated();
      showToast('Profile and Hero Banner updated.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not save profile.');
    }
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillForm.name.trim()) {
      setErrorBanner('Skill or software name is required.');
      return;
    }
    try {
      await saveSkillAdmin({
        ...skillForm,
        id: editingSkillId ?? undefined,
      });
      setEditingSkillId(null);
      setSkillForm({ ...EMPTY_SKILL, displayOrder: skills.length + 1 });
      await loadAdminData();
      onDataUpdated();
      showToast('Skill entry saved.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not save skill.');
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      await deleteSkillAdmin(id);
      await loadAdminData();
      onDataUpdated();
      showToast('Skill entry deleted.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not delete skill.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSettingsAdmin(settings);
      await loadAdminData();
      onDataUpdated();
      showToast('Website & contact settings saved.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not save settings.');
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatusAdmin(id, status);
      await loadAdminData();
      if (selectedInquiry?.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status });
      }
      showToast(`Inquiry marked as ${status}.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not update inquiry.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteInquiryAdmin(id);
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
      await loadAdminData();
      showToast('Inquiry deleted.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not delete inquiry.');
    }
  };

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      if (inquiryStatusFilter !== 'all' && inq.status !== inquiryStatusFilter) {
        return false;
      }
      if (!inquirySearch.trim()) return true;
      const q = inquirySearch.toLowerCase();
      return (
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.projectType.toLowerCase().includes(q) ||
        inq.description.toLowerCase().includes(q)
      );
    });
  }, [inquiries, inquiryStatusFilter, inquirySearch]);

  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;
  const featuredCount = projects.filter((p) => p.featured).length;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#171525] text-white flex items-center justify-center">
        <p className="text-sm text-[#A49FB8]">Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#171525] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl bg-[#1E1B30] border border-white/10 p-8 text-center">
          <p className="text-xs font-bold text-[#D4FF58] mb-2">MAHIN STUDIO</p>
          <h1 className="font-display text-2xl font-bold text-white mb-2">
            Admin Dashboard Sign In
          </h1>
          <p className="text-sm text-[#A49FB8] mb-6">
            Sign in with your authorized administrator Google account to manage projects, hero banner, bio, skills, and client inquiries.
          </p>
          {authError && (
            <div className="mb-4 rounded-lg bg-[#FF704D]/15 border border-[#FF704D]/50 p-3 text-xs text-[#FFD2C6]">
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full h-12 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm hover:brightness-95 transition cursor-pointer"
          >
            Continue with Google
          </button>
          <button
            type="button"
            onClick={onBackToSite}
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#A49FB8] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#171525] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl bg-[#1E1B30] border border-white/10 p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#FF704D] mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold mb-2">
            Admin Access Restricted
          </h1>
          <p className="text-sm text-[#A49FB8] mb-6">
            Signed in as <span className="text-white">{user.email}</span>. This account does not have administrator permissions.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="h-10 px-4 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/15 cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="h-10 px-4 rounded-lg bg-[#D4FF58] text-[#171525] text-xs font-bold cursor-pointer"
            >
              Back to Portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: Film },
    { id: 'profile', label: 'Profile & Banner', icon: User },
    { id: 'skills', label: 'Skills & Tools', icon: Wrench },
    { id: 'inquiries', label: `Inquiries (${newInquiryCount})`, icon: Inbox },
    { id: 'settings', label: 'Settings & SEO', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#171525] text-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 h-16 bg-[#141221]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9C5D8] hover:text-white cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Live Site</span>
          </button>
          <span className="text-white/20">|</span>
          <span className="font-display font-bold text-sm sm:text-base text-[#D4FF58] whitespace-nowrap">
            MAHIN Admin Studio
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-[#A49FB8] truncate max-w-[200px]">
            {user.email}
          </span>
          <button
            type="button"
            onClick={() => signOutAdmin()}
            className="h-9 px-3.5 rounded-lg border border-white/15 bg-[#1E1B30] hover:border-[#FF704D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Bar */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[#1E1B30] border border-white/10 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-10 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#D4FF58] text-[#171525]'
                    : 'text-[#C9C5D8] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {statusMessage && (
          <div className="mb-6 rounded-xl bg-[#D4FF58]/10 border border-[#D4FF58]/40 px-4 py-3 flex items-center gap-2.5 text-sm text-[#D4FF58]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorBanner && (
          <div className="mb-6 rounded-xl bg-[#FF704D]/15 border border-[#FF704D]/50 px-4 py-3 text-sm text-[#FFD2C6]">
            {errorBanner}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-xl bg-[#1E1B30] border border-white/10 p-5">
                <p className="text-xs text-[#A49FB8]">Total Projects</p>
                <p className="font-display text-3xl font-bold text-white mt-2 tabular-nums">
                  {projects.length}
                </p>
              </div>
              <div className="rounded-xl bg-[#1E1B30] border border-white/10 p-5">
                <p className="text-xs text-[#A49FB8]">Featured Projects</p>
                <p className="font-display text-3xl font-bold text-[#D4FF58] mt-2 tabular-nums">
                  {featuredCount}
                </p>
              </div>
              <div className="rounded-xl bg-[#1E1B30] border border-white/10 p-5">
                <p className="text-xs text-[#A49FB8]">Total Inquiries</p>
                <p className="font-display text-3xl font-bold text-white mt-2 tabular-nums">
                  {inquiries.length}
                </p>
              </div>
              <div className="rounded-xl bg-[#1E1B30] border border-white/10 p-5">
                <p className="text-xs text-[#A49FB8]">New Inquiries</p>
                <p className="font-display text-3xl font-bold text-[#9D70FF] mt-2 tabular-nums">
                  {newInquiryCount}
                </p>
              </div>
            </div>

            {projects.length === 0 && (
              <div className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-[#D4FF58]" />
                    <span>Initialize Profile & Skills in Firestore</span>
                  </h2>
                  <p className="text-sm text-[#A49FB8] mt-1">
                    Save your default profile, software tools, and site settings to Firestore, then add your real video projects in the Projects tab.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loadingData}
                  onClick={handleSeedDatabase}
                  className="h-11 px-5 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Initialize Profile & Skills
                </button>
              </div>
            )}

            {projects.some((p) => p.isSample) && (
              <div className="rounded-2xl bg-[#FF704D]/10 border border-[#FF704D]/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Demo / Sample Projects Detected
                  </h2>
                  <p className="text-sm text-[#FFD2C6] mt-1">
                    Remove previously seeded sample projects from Firestore in one click.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loadingData}
                  onClick={handleRemoveAllSamples}
                  className="h-11 px-5 rounded-lg bg-[#FF704D] text-[#171525] font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Delete All Demo Projects
                </button>
              </div>
            )}

            <div className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6">
              <h2 className="font-display text-lg font-bold text-white mb-4">
                Recent Client Submissions
              </h2>
              {inquiries.length === 0 ? (
                <p className="text-sm text-[#A49FB8]">No client inquiries received yet.</p>
              ) : (
                <div className="divide-y divide-white/10">
                  {inquiries.slice(0, 5).map((inq) => (
                    <div
                      key={inq.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {inq.fullName}{' '}
                          <span className="text-xs font-normal text-[#A49FB8]">
                            · {inq.projectType}
                          </span>
                        </p>
                        <p className="text-xs text-[#A49FB8] truncate max-w-xl">
                          {inq.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInquiry(inq);
                          setActiveTab('inquiries');
                        }}
                        className="text-xs font-semibold text-[#D4FF58] hover:underline w-fit cursor-pointer"
                      >
                        Open Message ({inq.status})
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveProject}
              className="lg:col-span-5 rounded-2xl bg-[#1E1B30] border border-white/10 p-6 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">
                  {editingProjectId ? 'Edit Project' : 'Add New Project'}
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProjectId(null);
                      setEditingProjectCreatedAt(undefined);
                      setProjectForm({ ...EMPTY_PROJECT, displayOrder: projects.length + 1 });
                    }}
                    className="text-xs text-[#A49FB8] hover:text-white cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={projectForm.title}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      title: e.target.value,
                      slug: editingProjectId ? projectForm.slug : slugify(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Category
                  </label>
                  <select
                    value={projectForm.category}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        category: e.target.value as ProjectCategory,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-lg bg-[#141221] border border-white/15 text-xs text-white"
                  >
                    <option value="YouTube Videos">YouTube Videos</option>
                    <option value="Reels & Shorts">Reels & Shorts</option>
                    <option value="Cinematic Videos">Cinematic Videos</option>
                    <option value="Motion Graphics">Motion Graphics</option>
                    <option value="Commercial Videos">Commercial Videos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Video Provider
                  </label>
                  <select
                    value={projectForm.videoProvider}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        videoProvider: e.target.value as VideoProvider,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-lg bg-[#141221] border border-white/15 text-xs text-white"
                  >
                    <option value="youtube">YouTube</option>
                    <option value="vimeo">Vimeo</option>
                    <option value="googledrive">Google Drive</option>
                    <option value="cloudinary">Cloudinary</option>
                    <option value="mux">Mux</option>
                    <option value="mp4">Direct MP4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Video URL *
                </label>
                <input
                  type="url"
                  required
                  maxLength={1000}
                  value={projectForm.videoUrl}
                  onChange={(e) => {
                    const url = e.target.value;
                    const isDrive = Boolean(extractGoogleDriveId(url));
                    const driveThumb = isDrive ? getGoogleDriveThumbnailUrl(url) : null;
                    setProjectForm((prev) => ({
                      ...prev,
                      videoUrl: url,
                      videoProvider: isDrive ? 'googledrive' : prev.videoProvider,
                      thumbnailUrl:
                        driveThumb && prev.thumbnailUrl === HERO_BANNER_IMAGE
                          ? driveThumb
                          : prev.thumbnailUrl,
                    }));
                  }}
                  placeholder="https://youtube.com/watch?v=... or https://drive.google.com/file/d/..."
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Thumbnail URL
                </label>
                <input
                  type="text"
                  maxLength={1000}
                  value={projectForm.thumbnailUrl}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, thumbnailUrl: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Aspect Ratio
                  </label>
                  <select
                    value={projectForm.aspectRatio}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        aspectRatio: e.target.value as AspectRatio,
                      })
                    }
                    className="w-full h-10 px-2 rounded-lg bg-[#141221] border border-white/15 text-xs text-white"
                  >
                    <option value="16:9">16:9</option>
                    <option value="9:16">9:16</option>
                    <option value="4:3">4:3</option>
                    <option value="1:1">1:1</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Duration
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    placeholder="04:20"
                    value={projectForm.duration || ''}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, duration: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={projectForm.displayOrder}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  className="w-full p-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#C9C5D8]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projectForm.published}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, published: e.target.checked })
                    }
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, featured: e.target.checked })
                    }
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(projectForm.isSample)}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, isSample: e.target.checked })
                    }
                  />
                  <span>Mark as Sample</span>
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingProjectId ? 'Update Project' : 'Save Project'}</span>
                </button>
                {projectForm.videoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewVideo({
                        title: projectForm.title || 'Project Preview',
                        description: projectForm.description,
                        category: projectForm.category,
                        duration: projectForm.duration,
                        videoUrl: projectForm.videoUrl,
                        videoProvider: projectForm.videoProvider,
                        thumbnailUrl: projectForm.thumbnailUrl,
                        aspectRatio: projectForm.aspectRatio,
                      })
                    }
                    className="h-11 px-4 rounded-lg border border-white/15 text-xs font-semibold text-white hover:border-[#9D70FF] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview</span>
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {projects.length === 0 ? (
                <div className="rounded-2xl bg-[#1E1B30] border border-white/10 p-8 text-center text-sm text-[#A49FB8]">
                  No projects saved in Firestore yet. Add a project using the form or seed starter projects from Overview.
                </div>
              ) : (
                projects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl bg-[#1E1B30] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={p.thumbnailUrl || HERO_BANNER_IMAGE}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-24 h-14 object-cover rounded-lg bg-[#141221] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-[#9D70FF] font-semibold">
                          #{p.displayOrder} · {p.category} · {p.aspectRatio}
                        </p>
                        <h3 className="font-display text-sm font-bold text-white truncate">
                          {p.title}
                        </h3>
                        <p className="text-xs text-[#A49FB8]">
                          {p.published ? 'Published' : 'Draft'} ·{' '}
                          {p.featured ? 'Featured' : 'Standard'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleProjectFlag(p, 'published')}
                        className="h-8 px-2.5 rounded-md border border-white/15 text-xs text-white hover:border-[#D4FF58] cursor-pointer"
                      >
                        {p.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleProjectFlag(p, 'featured')}
                        className="h-8 px-2.5 rounded-md border border-white/15 text-xs text-white hover:border-[#9D70FF] cursor-pointer"
                      >
                        {p.featured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditProject(p)}
                        className="h-8 px-2.5 rounded-md bg-white/10 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${p.title}`}
                        onClick={() => handleDeleteProject(p.id)}
                        className="h-8 w-8 rounded-md bg-[#FF704D]/15 text-[#FF704D] hover:bg-[#FF704D]/25 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* PROFILE & HERO BANNER TAB */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6 sm:p-8 space-y-6 max-w-4xl"
          >
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D4FF58]" />
              <span>Profile, Showreel & Hero Center Banner</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Professional Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={profile.title}
                  onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={profile.tagline}
                  onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Experience Level
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={profile.experienceLevel}
                  onChange={(e) =>
                    setProfile({ ...profile, experienceLevel: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D4FF58] mb-1.5">
                Hero Center PNG / Showcase Banner URL
              </label>
              <input
                type="text"
                maxLength={1000}
                value={profile.heroBannerUrl}
                onChange={(e) =>
                  setProfile({ ...profile, heroBannerUrl: e.target.value })
                }
                placeholder={HERO_BANNER_IMAGE}
                className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-[#D4FF58]/40 text-sm text-white"
              />
              <p className="text-[11px] text-[#A49FB8] mt-1">
                Displayed in the middle of the Hero section. Accepts PNG, JPG, WebP, or local asset URLs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Profile Photo URL
                </label>
                <input
                  type="text"
                  maxLength={1000}
                  value={profile.profilePhotoUrl}
                  onChange={(e) =>
                    setProfile({ ...profile, profilePhotoUrl: e.target.value })
                  }
                  placeholder={PROFILE_PORTRAIT_IMAGE}
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Availability Status
                </label>
                <select
                  value={profile.availabilityStatus}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      availabilityStatus: e.target.value as Profile['availabilityStatus'],
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                >
                  <option value="available">Available</option>
                  <option value="limited">Limited Slots</option>
                  <option value="booked">Currently Booked</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Showreel Provider
                </label>
                <select
                  value={profile.showreelProvider}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      showreelProvider: e.target.value as VideoProvider,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                >
                  <option value="youtube">YouTube</option>
                  <option value="vimeo">Vimeo</option>
                  <option value="googledrive">Google Drive</option>
                  <option value="cloudinary">Cloudinary</option>
                  <option value="mux">Mux</option>
                  <option value="mp4">Direct MP4</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Showreel Video URL
                </label>
                <input
                  type="text"
                  maxLength={1000}
                  value={profile.showreelUrl}
                  onChange={(e) =>
                    setProfile({ ...profile, showreelUrl: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Biography (English)
                </label>
                <textarea
                  rows={4}
                  maxLength={2500}
                  value={profile.bioEn}
                  onChange={(e) => setProfile({ ...profile, bioEn: e.target.value })}
                  className="w-full p-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Biography (Bangla / বাংলা)
                </label>
                <textarea
                  rows={4}
                  maxLength={2500}
                  value={profile.bioBn}
                  onChange={(e) => setProfile({ ...profile, bioBn: e.target.value })}
                  className="w-full p-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="h-11 px-6 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm cursor-pointer"
            >
              Save Profile & Banner
            </button>
          </form>
        )}

        {/* SKILLS & TOOLS TAB */}
        {activeTab === 'skills' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveSkill}
              className="lg:col-span-5 rounded-2xl bg-[#1E1B30] border border-white/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-lg font-bold text-white">
                {editingSkillId ? 'Edit Skill / Software' : 'Add Skill or Software'}
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Entry Type
                </label>
                <select
                  value={skillForm.type}
                  onChange={(e) =>
                    setSkillForm({
                      ...skillForm,
                      type: e.target.value as 'skill' | 'software',
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                >
                  <option value="skill">Editing Discipline</option>
                  <option value="software">Software Tool</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Name (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={skillForm.name}
                    onChange={(e) =>
                      setSkillForm({ ...skillForm, name: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Name (BN)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={skillForm.nameBn || ''}
                    onChange={(e) =>
                      setSkillForm({ ...skillForm, nameBn: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Focus Tag
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    placeholder="e.g. Primary NLE"
                    value={skillForm.level || ''}
                    onChange={(e) =>
                      setSkillForm({ ...skillForm, level: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                    Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={skillForm.displayOrder}
                    onChange={(e) =>
                      setSkillForm({
                        ...skillForm,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={skillForm.description || ''}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, description: e.target.value })
                  }
                  className="w-full p-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm cursor-pointer"
              >
                {editingSkillId ? 'Update Entry' : 'Add Entry'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl bg-[#1E1B30] border border-white/10 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#9D70FF] font-semibold">
                      #{s.displayOrder} · {s.type === 'software' ? 'Software' : 'Skill'}
                    </p>
                    <h3 className="font-display text-sm font-bold text-white">
                      {s.name}
                    </h3>
                    <p className="text-xs text-[#A49FB8]">{s.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSkillId(s.id);
                        setSkillForm({
                          name: s.name,
                          nameBn: s.nameBn || '',
                          type: s.type,
                          level: s.level || '',
                          description: s.description || '',
                          iconName: s.iconName || 'Film',
                          displayOrder: s.displayOrder,
                          published: s.published,
                        });
                      }}
                      className="h-8 px-3 rounded-md bg-white/10 text-xs font-semibold text-white cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(s.id)}
                      className="h-8 w-8 rounded-md bg-[#FF704D]/15 text-[#FF704D] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#A49FB8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search client name, email, or brief..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#1E1B30] border border-white/10 text-sm text-white"
                />
              </div>

              <select
                value={inquiryStatusFilter}
                onChange={(e) =>
                  setInquiryStatusFilter(e.target.value as 'all' | InquiryStatus)
                }
                className="h-10 px-3 rounded-lg bg-[#1E1B30] border border-white/10 text-sm text-white"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 space-y-3">
                {filteredInquiries.length === 0 ? (
                  <div className="rounded-2xl bg-[#1E1B30] border border-white/10 p-8 text-center text-sm text-[#A49FB8]">
                    No inquiries match your filter.
                  </div>
                ) : (
                  filteredInquiries.map((inq) => (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => setSelectedInquiry(inq)}
                      className={`w-full text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                        selectedInquiry?.id === inq.id
                          ? 'bg-[#25213D] border-[#D4FF58]'
                          : 'bg-[#1E1B30] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-display font-bold text-sm text-white">
                          {inq.fullName}
                        </span>
                        <span className="text-xs font-semibold text-[#D4FF58] uppercase">
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#9D70FF] mb-1">
                        {inq.projectType} · {inq.email}
                      </p>
                      <p className="text-xs text-[#A49FB8] line-clamp-2">
                        {inq.description}
                      </p>
                    </button>
                  ))
                )}
              </div>

              <div className="lg:col-span-6">
                {selectedInquiry ? (
                  <div className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl font-bold text-white">
                          {selectedInquiry.fullName}
                        </h3>
                        <a
                          href={`mailto:${selectedInquiry.email}`}
                          className="text-sm text-[#D4FF58] hover:underline"
                        >
                          {selectedInquiry.email}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(selectedInquiry.id)}
                        className="h-9 px-3 rounded-lg bg-[#FF704D]/15 text-[#FF704D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10 text-xs">
                      <div>
                        <span className="text-[#A49FB8] block">Project Type</span>
                        <span className="text-white font-semibold">
                          {selectedInquiry.projectType}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#A49FB8] block">Budget Range</span>
                        <span className="text-white font-semibold">
                          {selectedInquiry.budgetRange || 'Not specified'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#A49FB8] block">Preferred Deadline</span>
                        <span className="text-white font-semibold">
                          {selectedInquiry.preferredDeadline || 'Flexible'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#A49FB8] block">Status</span>
                        <span className="text-[#D4FF58] font-semibold uppercase">
                          {selectedInquiry.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-[#A49FB8] mb-2">Project Brief</p>
                      <p className="text-sm text-white leading-relaxed whitespace-pre-wrap">
                        {selectedInquiry.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {(['new', 'read', 'replied', 'archived'] as InquiryStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              handleUpdateInquiryStatus(selectedInquiry.id, st)
                            }
                            className={`h-9 px-3.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                              selectedInquiry.status === st
                                ? 'bg-[#D4FF58] text-[#171525]'
                                : 'bg-[#141221] border border-white/15 text-white'
                            }`}
                          >
                            Mark {st}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#1E1B30] border border-white/10 p-8 text-center text-sm text-[#A49FB8]">
                    Select an inquiry from the list to view full details and manage status.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS & SEO TAB */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6 sm:p-8 space-y-5 max-w-3xl"
          >
            <h2 className="font-display text-xl font-bold text-white">
              Contact Links, Socials & SEO Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  maxLength={160}
                  value={settings.contactEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, contactEmail: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Facebook URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={settings.facebookUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, facebookUrl: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  YouTube URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={settings.youtubeUrl || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, youtubeUrl: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Instagram URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={settings.instagramUrl || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, instagramUrl: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                SEO Page Title
              </label>
              <input
                type="text"
                maxLength={120}
                value={settings.seoTitle}
                onChange={(e) =>
                  setSettings({ ...settings, seoTitle: e.target.value })
                }
                className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={settings.seoDescription}
                onChange={(e) =>
                  setSettings({ ...settings, seoDescription: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Default Language
                </label>
                <select
                  value={settings.defaultLanguage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultLanguage: e.target.value as Language,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                >
                  <option value="en">English (EN)</option>
                  <option value="bn">Bangla (বাংলা)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C9C5D8] mb-1.5">
                  Footer Note (English)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={settings.footerTextEn || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, footerTextEn: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="h-11 px-6 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm cursor-pointer"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
