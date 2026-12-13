import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from './defaults';
import type {
  Inquiry,
  InquiryStatus,
  Profile,
  Project,
  SiteSettings,
  Skill,
} from '../types/portfolio';

export async function fetchPublicPortfolioData(): Promise<{
  projects: Project[];
  profile: Profile;
  skills: Skill[];
  settings: SiteSettings;
  fromFirestore: boolean;
}> {
  let profile = DEFAULT_PROFILE;
  let settings = DEFAULT_SETTINGS;
  let projects: Project[] = [];
  let skills: Skill[] = [];
  let fromFirestore = false;

  try {
    const profileSnap = await getDoc(doc(db, 'profile', 'main'));
    if (profileSnap.exists()) {
      profile = { ...DEFAULT_PROFILE, ...(profileSnap.data() as Profile) };
      if (/intermediate/i.test(profile.bioEn)) {
        profile.bioEn = DEFAULT_PROFILE.bioEn;
      }
      if (profile.bioBn.includes('ইন্টারমিডিয়েট') || profile.bioBn.includes('ইন্টারমিডিয়েট')) {
        profile.bioBn = DEFAULT_PROFILE.bioBn;
      }
      if (/intermediate/i.test(profile.experienceLevel)) {
        profile.experienceLevel = DEFAULT_PROFILE.experienceLevel;
      }
      if (
        !profile.profilePhotoUrl ||
        profile.profilePhotoUrl.includes('mahin_profile_portrait_1796906874709.jpg')
      ) {
        profile.profilePhotoUrl = DEFAULT_PROFILE.profilePhotoUrl;
      }
      fromFirestore = true;
    }
  } catch (err) {
    console.warn('Using default profile fallback:', err);
  }

  try {
    const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
    if (settingsSnap.exists()) {
      const remoteSettings = settingsSnap.data() as SiteSettings;
      settings = { ...DEFAULT_SETTINGS, ...remoteSettings };
      if (
        !settings.whatsappNumber ||
        settings.whatsappNumber.includes('01700000000') ||
        settings.whatsappNumber.trim() === '01827006036'
      ) {
        settings.whatsappNumber = DEFAULT_SETTINGS.whatsappNumber;
      }
      if (!settings.facebookUrl || /^https?:\/\/(www\.)?facebook\.com\/?$/i.test(settings.facebookUrl)) {
        settings.facebookUrl = DEFAULT_SETTINGS.facebookUrl;
      }
      if (!settings.youtubeUrl || /^https?:\/\/(www\.)?youtube\.com\/?$/i.test(settings.youtubeUrl)) {
        settings.youtubeUrl = DEFAULT_SETTINGS.youtubeUrl;
      }
      if (!settings.instagramUrl || /^https?:\/\/(www\.)?instagram\.com\/?$/i.test(settings.instagramUrl)) {
        settings.instagramUrl = DEFAULT_SETTINGS.instagramUrl;
      }
    }
  } catch (err) {
    console.warn('Using default settings fallback:', err);
  }

  try {
    const projectsQ = query(
      collection(db, 'projects'),
      where('published', '==', true),
      orderBy('displayOrder', 'asc'),
      limit(100),
    );
    const snap = await getDocs(projectsQ);
    projects = snap.docs.map((d) => ({ ...(d.data() as Omit<Project, 'id'>), id: d.id }));
    if (projects.length > 0) fromFirestore = true;
  } catch (err) {
    // Fallback without composite index requirement if index is not built yet
    try {
      const simpleQ = query(
        collection(db, 'projects'),
        where('published', '==', true),
        limit(100),
      );
      const snap = await getDocs(simpleQ);
      projects = snap.docs
        .map((d) => ({ ...(d.data() as Omit<Project, 'id'>), id: d.id }))
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      if (projects.length > 0) fromFirestore = true;
    } catch (innerErr) {
      console.warn('Using sample projects fallback:', innerErr || err);
    }
  }

  try {
    const skillsQ = query(
      collection(db, 'skills'),
      where('published', '==', true),
      limit(100),
    );
    const snap = await getDocs(skillsQ);
    skills = snap.docs
      .map((d) => ({ ...(d.data() as Omit<Skill, 'id'>), id: d.id }))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch (err) {
    console.warn('Using default skills fallback:', err);
  }

  const publishedProjects = projects
    .filter((p) => !p.isSample)
    .map((p) =>
      p.id === 'latest-mahin-project' &&
      (p.videoUrl.includes('1vPUoz5OYoSzx2iMsxgmLXJFdUnYgaxx6') ||
        p.videoUrl.includes('lv_0_20261209185558_6791a7e7.mp4'))
        ? DEFAULT_PROJECTS[0]
        : p,
    );

  const builtInShort = DEFAULT_PROJECTS[1];
  const hasShortInFirestore =
    Boolean(builtInShort) &&
    projects.some(
      (p) =>
        p.id === builtInShort.id ||
        p.videoUrl.includes('chachra_ward9_explainer_9b0d2f99.mp4'),
    );

  const finalProjects =
    publishedProjects.length === 0
      ? DEFAULT_PROJECTS
      : builtInShort && !hasShortInFirestore
        ? [...publishedProjects, builtInShort]
        : publishedProjects;

  return {
    projects: finalProjects,
    profile,
    skills: skills.length > 0 ? skills : DEFAULT_SKILLS,
    settings,
    fromFirestore,
  };
}

export async function submitInquiryToFirestore(payload: {
  fullName: string;
  email: string;
  projectType: string;
  budgetRange?: string;
  description: string;
  preferredDeadline?: string;
}): Promise<string> {
  const newRef = doc(collection(db, 'inquiries'));
  const path = `inquiries/${newRef.id}`;
  try {
    await setDoc(newRef, {
      fullName: payload.fullName.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 160),
      projectType: payload.projectType.trim().slice(0, 80),
      budgetRange: (payload.budgetRange || '').trim().slice(0, 80),
      description: payload.description.trim().slice(0, 3000),
      preferredDeadline: (payload.preferredDeadline || '').trim().slice(0, 60),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------------- ADMIN OPERATIONS ----------------

export async function fetchAllAdminData(): Promise<{
  projects: Project[];
  profile: Profile;
  skills: Skill[];
  settings: SiteSettings;
  inquiries: Inquiry[];
}> {
  let projects: Project[] = [];
  let skills: Skill[] = [];
  let inquiries: Inquiry[] = [];
  let profile = DEFAULT_PROFILE;
  let settings = DEFAULT_SETTINGS;

  try {
    const snap = await getDocs(query(collection(db, 'projects'), limit(200)));
    projects = snap.docs
      .map((d) => ({ ...(d.data() as Omit<Project, 'id'>), id: d.id }))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }

  try {
    const snap = await getDocs(query(collection(db, 'skills'), limit(100)));
    skills = snap.docs
      .map((d) => ({ ...(d.data() as Omit<Skill, 'id'>), id: d.id }))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'skills');
  }

  try {
    const snap = await getDocs(query(collection(db, 'inquiries'), limit(200)));
    inquiries = snap.docs
      .map((d) => ({ ...(d.data() as Omit<Inquiry, 'id'>), id: d.id }))
      .sort((a, b) => {
        const aSec = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const bSec = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return bSec - aSec;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }

  try {
    const profileSnap = await getDoc(doc(db, 'profile', 'main'));
    if (profileSnap.exists()) {
      profile = { ...DEFAULT_PROFILE, ...(profileSnap.data() as Profile) };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'profile/main');
  }

  try {
    const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
    if (settingsSnap.exists()) {
      settings = { ...DEFAULT_SETTINGS, ...(settingsSnap.data() as SiteSettings) };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/site');
  }

  return { projects, profile, skills, settings, inquiries };
}

export async function saveProjectAdmin(
  project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: unknown },
): Promise<string> {
  const id = project.id || doc(collection(db, 'projects')).id;
  const ref = doc(db, 'projects', id);
  const payload = {
    title: project.title.trim().slice(0, 140),
    slug: project.slug.trim().slice(0, 160),
    description: project.description.trim().slice(0, 2000),
    category: project.category,
    videoProvider: project.videoProvider,
    videoUrl: project.videoUrl.trim().slice(0, 1000),
    thumbnailUrl: project.thumbnailUrl.trim().slice(0, 1000),
    aspectRatio: project.aspectRatio,
    duration: (project.duration || '').trim().slice(0, 24),
    featured: Boolean(project.featured),
    published: Boolean(project.published),
    isSample: Boolean(project.isSample),
    displayOrder: Number(project.displayOrder) || 0,
    updatedAt: serverTimestamp(),
  };

  try {
    if (project.id && project.createdAt) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: project.createdAt ?? serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, project.id ? OperationType.UPDATE : OperationType.CREATE, `projects/${id}`);
  }
}

export async function deleteProjectAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function saveProfileAdmin(profile: Profile): Promise<void> {
  try {
    await setDoc(doc(db, 'profile', 'main'), {
      name: profile.name.trim().slice(0, 80),
      title: profile.title.trim().slice(0, 120),
      tagline: profile.tagline.trim().slice(0, 160),
      bioEn: profile.bioEn.trim().slice(0, 2500),
      bioBn: profile.bioBn.trim().slice(0, 2500),
      philosophyEn: (profile.philosophyEn || '').trim().slice(0, 1000),
      philosophyBn: (profile.philosophyBn || '').trim().slice(0, 1000),
      profilePhotoUrl: profile.profilePhotoUrl.trim().slice(0, 1000),
      heroBannerUrl: profile.heroBannerUrl.trim().slice(0, 1000),
      showreelUrl: profile.showreelUrl.trim().slice(0, 1000),
      showreelProvider: profile.showreelProvider,
      showreelPosterUrl: profile.showreelPosterUrl.trim().slice(0, 1000),
      availabilityStatus: profile.availabilityStatus,
      availabilityTextEn: (profile.availabilityTextEn || '').trim().slice(0, 120),
      availabilityTextBn: (profile.availabilityTextBn || '').trim().slice(0, 120),
      experienceLevel: profile.experienceLevel.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'profile/main');
  }
}

export async function saveSkillAdmin(
  skill: Omit<Skill, 'id' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = skill.id || doc(collection(db, 'skills')).id;
  try {
    await setDoc(doc(db, 'skills', id), {
      name: skill.name.trim().slice(0, 100),
      nameBn: (skill.nameBn || '').trim().slice(0, 120),
      type: skill.type,
      level: (skill.level || '').trim().slice(0, 60),
      description: (skill.description || '').trim().slice(0, 400),
      iconName: (skill.iconName || 'Film').trim().slice(0, 40),
      displayOrder: Number(skill.displayOrder) || 0,
      published: Boolean(skill.published),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `skills/${id}`);
  }
}

export async function deleteSkillAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
  }
}

export async function saveSettingsAdmin(settings: SiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 30),
      contactEmail: settings.contactEmail.trim().slice(0, 160),
      facebookUrl: settings.facebookUrl.trim().slice(0, 300),
      youtubeUrl: (settings.youtubeUrl || '').trim().slice(0, 300),
      instagramUrl: (settings.instagramUrl || '').trim().slice(0, 300),
      seoTitle: settings.seoTitle.trim().slice(0, 120),
      seoDescription: settings.seoDescription.trim().slice(0, 300),
      socialImageUrl: (settings.socialImageUrl || '').trim().slice(0, 1000),
      defaultLanguage: settings.defaultLanguage,
      footerTextEn: (settings.footerTextEn || '').trim().slice(0, 200),
      footerTextBn: (settings.footerTextBn || '').trim().slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}

export async function updateInquiryStatusAdmin(
  id: string,
  status: InquiryStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
  }
}

export async function seedInitialPortfolioAdmin(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'profile', 'main'), {
      ...DEFAULT_PROFILE,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'site'), {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const s of DEFAULT_SKILLS) {
      const { id, ...rest } = s;
      batch.set(doc(db, 'skills', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
    }

    for (const p of DEFAULT_PROJECTS) {
      const { id, ...rest } = p;
      batch.set(doc(db, 'projects', id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedInitialPortfolio');
  }
}

export async function deleteSampleProjectsAdmin(sampleIds: string[]): Promise<void> {
  if (sampleIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of sampleIds) {
      batch.delete(doc(db, 'projects', id));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'projects/samples');
  }
}
