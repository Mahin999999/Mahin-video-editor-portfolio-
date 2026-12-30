export type Language = 'en' | 'bn';

export type ProjectCategory =
  | 'YouTube Videos'
  | 'Reels & Shorts'
  | 'Cinematic Videos'
  | 'Motion Graphics'
  | 'Commercial Videos';

export type VideoProvider = 'youtube' | 'vimeo' | 'googledrive' | 'mp4' | 'cloudinary' | 'mux';
export type AspectRatio = '16:9' | '9:16' | '4:3' | '1:1';
export type InquiryStatus = 'new' | 'read' | 'replied' | 'archived';

export interface Project {
  id: string;
  title: string;
  titleBn?: string;
  slug: string;
  description: string;
  descriptionBn?: string;
  category: ProjectCategory;
  videoProvider: VideoProvider;
  videoUrl: string;
  thumbnailUrl: string;
  aspectRatio: AspectRatio;
  duration?: string;
  featured: boolean;
  published: boolean;
  isSample?: boolean;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  bioEn: string;
  bioBn: string;
  philosophyEn?: string;
  philosophyBn?: string;
  profilePhotoUrl: string;
  heroBannerUrl: string;
  showreelUrl: string;
  showreelProvider: VideoProvider;
  showreelPosterUrl: string;
  availabilityStatus: 'available' | 'limited' | 'booked';
  availabilityTextEn?: string;
  availabilityTextBn?: string;
  experienceLevel: string;
  updatedAt?: unknown;
}

export interface Skill {
  id: string;
  name: string;
  nameBn?: string;
  type: 'skill' | 'software';
  level?: string;
  description?: string;
  iconName?: string;
  displayOrder: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  projectType: string;
  budgetRange?: string;
  description: string;
  preferredDeadline?: string;
  status: InquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  whatsappNumber: string;
  contactEmail: string;
  facebookUrl: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  seoTitle: string;
  seoDescription: string;
  socialImageUrl?: string;
  defaultLanguage: Language;
  footerTextEn?: string;
  footerTextBn?: string;
  updatedAt?: unknown;
}
