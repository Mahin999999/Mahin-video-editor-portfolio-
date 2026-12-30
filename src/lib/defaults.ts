import type { Profile, Project, SiteSettings, Skill } from '../types/portfolio';
import { assetUrl } from './assets';

export const BRAND_LOGO_IMAGE = assetUrl('/assets/aistudio/Picsart_26-12-13_10-57-15-457_17f17136.png');
export const HERO_BANNER_IMAGE = assetUrl('/assets/aistudio/Picsart_26-12-10_19-55-57-345_7dfe8012.png');
export const BOX_ABOUT_IMAGE = assetUrl('/assets/aistudio/file_00000000333c82118efe34d24925a8ff_ac454659.png');
export const BOX_SKILLS_IMAGE = assetUrl('/assets/aistudio/Gemini_Generated_Image_rg2zqorg2zqorg2z_28db673a.png');
export const BOX_MOTION_IMAGE = assetUrl('/assets/aistudio/Gemini_Generated_Image_d1kzugd1kzugd1kz_d71a2de8.png');
export const SHOWREEL_POSTER_IMAGE = assetUrl('/src/assets/images/hero_center_banner_1796906873850.jpg');
export const PROFILE_PORTRAIT_IMAGE = assetUrl('/assets/aistudio/Picsart_26-12-13_11-29-58-393_9614a3f9.jpg');
export const YOUTUBE_DOC_IMAGE = assetUrl('/src/assets/images/project_youtube_doc_1796906876755.jpg');
export const COMMERCIAL_SPOT_IMAGE = assetUrl('/src/assets/images/project_commercial_spot_1796906875738.jpg');
export const MOTION_GRAPHICS_IMAGE = assetUrl('/src/assets/images/project_motion_graphics_1796906878164.jpg');
export const REEL_VERTICAL_IMAGE = assetUrl('/src/assets/images/project_reel_vertical_1796906877863.jpg');

export const DEFAULT_PROFILE: Profile = {
  name: 'MAHIN',
  title: 'Professional Video Editor',
  tagline: 'Turning raw footage into stories ✌️',
  bioEn:
    "I'm MAHIN, a Professional Video Editor who enjoys turning ideas and raw footage into compelling visual stories. I focus on creating engaging, polished, and meaningful video experiences for creators, brands, and storytellers across Bangladesh and internationally.",
  bioBn:
    'আমি মাহিন, একজন পেশাদার ভিডিও এডিটর। আমার ভালোলাগা হলো কাঁচা ফুটেজ ও আইডিয়াকে প্রাণবন্ত, পরিচ্ছন্ন এবং অর্থবহ ভিজ্যুয়াল গল্পে রূপান্তর করা। দেশি ও আন্তর্জাতিক ক্রিয়েটর এবং ব্র্যান্ডের জন্য দর্শক-আকর্ষী ভিডিও তৈরিতে আমি মনোযোগী।',
  philosophyEn:
    'Every cut should earn its place on the timeline — balancing rhythm, sound texture, and emotion so the viewer stays locked in from frame one.',
  philosophyBn:
    'টাইমলাইনের প্রতিটি কাট যেন গল্পকে এগিয়ে নিয়ে যায়—ছন্দ, সাউন্ড এবং রঙের সামঞ্জস্যে দর্শককে প্রথম ফ্রেম থেকেই ধরে রাখাই আমার লক্ষ্য।',
  profilePhotoUrl: PROFILE_PORTRAIT_IMAGE,
  heroBannerUrl: HERO_BANNER_IMAGE,
  showreelUrl: '',
  showreelProvider: 'youtube',
  showreelPosterUrl: SHOWREEL_POSTER_IMAGE,
  availabilityStatus: 'available',
  availabilityTextEn: 'Open for Freelance & Monthly Retainers',
  availabilityTextBn: 'ফ্রিল্যান্স ও মাসিক প্রজেক্টের জন্য প্রস্তুত',
  experienceLevel: 'Professional Video Editor · Full-Spectrum Post-Production',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  whatsappNumber: '+8801827006036',
  contactEmail: 'itzmahinbabu@gmail.com',
  facebookUrl: 'https://www.facebook.com/share/1eGhT5AxhK/',
  youtubeUrl: 'https://youtube.com/@islamicbangladash?si=Ny4_b4aggHG9CNEN',
  instagramUrl: 'https://www.instagram.com/mahin_babu999?cnvx=MWw2M2R4eG9kMDNneg==',
  seoTitle: 'MAHIN | Professional Video Editor & Creative Storyteller',
  seoDescription:
    "Explore MAHIN's creative video editing portfolio. Discover YouTube editing, cinematic videos, reels, shorts, and motion graphics. Let's create something amazing.",
  socialImageUrl: HERO_BANNER_IMAGE,
  defaultLanguage: 'en',
  footerTextEn: 'Crafted for storytellers, creators, and modern brands.',
  footerTextBn: 'ক্রিয়েটর, স্টোরিটেলার এবং আধুনিক ব্র্যান্ডের জন্য নির্মিত।',
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'latest-mahin-project',
    title: 'SICIP Technical Training Promo',
    titleBn: 'এসআইসিআইপি টেকনিক্যাল ট্রেনিং প্রোমো',
    slug: 'sicip-technical-training-promo',
    description:
      'Commercial and motion-graphics promo edit for the SICIP skills training program at Saidpur Govt. Technical School & College — featuring kinetic Bengali typography, animated stipend counters, and crisp documentary pacing.',
    descriptionBn:
      'সৈয়দপুর সরকারি টেকনিক্যাল স্কুল ও কলেজে এসআইসিআইপি স্কিলস ট্রেনিং প্রোগ্রামের জন্য কমার্শিয়াল ও মোশন-গ্রাফিক্স প্রোমো এডিট—কাইনেটিক বাংলা টাইপোগ্রাফি, অ্যানিমেটেড স্টাইপেন্ড কাউন্টার এবং চমৎকার ডকুমেন্টারি পেসিং সহ।',
    category: 'Commercial Videos',
    videoProvider: 'mp4',
    videoUrl: assetUrl('/assets/aistudio/latest_project_web.mp4'),
    thumbnailUrl: assetUrl('/assets/aistudio/latest_project_poster.jpg'),
    aspectRatio: '16:9',
    duration: '00:45',
    featured: true,
    published: true,
    isSample: false,
    displayOrder: 1,
  },
  {
    id: 'chachra-ward9-explainer-reel',
    title: 'Chachra Union Ward 9 — Civic Motion Short',
    titleBn: 'চাচড়া ইউনিয়ন ওয়ার্ড ৯ — নাগরিক মোশন শর্ট',
    slug: 'chachra-ward9-civic-motion-short',
    description:
      'Vertical 9:16 civic motion-graphics short for Ward 9, Chachra Union — featuring kinetic Bengali typography, animated RTI legal cards, and clean timeline pacing.',
    descriptionBn:
      'ওয়ার্ড ৯, চাচড়া ইউনিয়নের জন্য ভার্টিক্যাল ৯:১৬ নাগরিক মোশন-গ্রাফিক্স শর্ট—কাইনেটিক বাংলা টাইপোগ্রাফি, অ্যানিমেটেড আরটিআই লিগ্যাল কার্ড এবং পরিচ্ছন্ন টাইমলাইন পেসিং।',
    category: 'Reels & Shorts',
    videoProvider: 'mp4',
    videoUrl: assetUrl('/assets/aistudio/chachra_ward9_explainer_9b0d2f99.mp4'),
    thumbnailUrl: assetUrl('/assets/aistudio/chachra_ward9_explainer_poster.jpg'),
    aspectRatio: '9:16',
    duration: '00:51',
    featured: false,
    published: true,
    isSample: false,
    displayOrder: 2,
  },
];

export const SAMPLE_PROJECTS: Project[] = [];

export const DEFAULT_SKILLS: Skill[] = [
  {
    id: 'skill-video-editing',
    name: 'Video Editing',
    nameBn: 'ভিডিও এডিটিং',
    type: 'skill',
    level: 'Core Craft',
    description: 'Narrative structure, rhythmic cuts, J/L-cuts, and clean pacing.',
    iconName: 'Scissors',
    displayOrder: 1,
    published: true,
  },
  {
    id: 'skill-motion-graphics',
    name: 'Motion Graphics',
    nameBn: 'মোশন গ্রাফিক্স',
    type: 'skill',
    level: 'Animation',
    description: 'Kinetic typography, lower thirds, logo stings, and graph-editor easing.',
    iconName: 'Layers',
    displayOrder: 2,
    published: true,
  },
  {
    id: 'skill-color-grading',
    name: 'Color Grading',
    nameBn: 'কালার গ্রেডিং',
    type: 'skill',
    level: 'Finishing',
    description: 'Balanced exposure, skin-tone protection, and cohesive visual looks.',
    iconName: 'Sliders',
    displayOrder: 3,
    published: true,
  },
  {
    id: 'skill-sound-design',
    name: 'Sound Design',
    nameBn: 'সাউন্ড ডিজাইন',
    type: 'skill',
    level: 'Audio Mix',
    description: 'Dialogue cleanup, foley risers, whooshes, and music beat-syncing.',
    iconName: 'Volume2',
    displayOrder: 4,
    published: true,
  },
  {
    id: 'skill-storytelling',
    name: 'Storytelling',
    nameBn: 'স্টোরিটেলিং',
    type: 'skill',
    level: 'Narrative',
    description: 'Strong hooks, retention curves, and emotional arc construction.',
    iconName: 'Film',
    displayOrder: 5,
    published: true,
  },
  {
    id: 'skill-vfx',
    name: 'Visual Effects',
    nameBn: 'ভিজ্যুয়াল ইফেক্টস',
    type: 'skill',
    level: 'Compositing',
    description: 'Clean masking, speed-ramp blending, tracking, and subtle compositing.',
    iconName: 'Wand2',
    displayOrder: 6,
    published: true,
  },
  {
    id: 'skill-social-editing',
    name: 'Social Media Editing',
    nameBn: 'সোশ্যাল মিডিয়া এডিটিং',
    type: 'skill',
    level: 'Short-Form',
    description: 'Platform-native 9:16 Reels, Shorts, and TikTok edits with crisp subtitles.',
    iconName: 'Smartphone',
    displayOrder: 7,
    published: true,
  },
  {
    id: 'software-premiere-pro',
    name: 'Adobe Premiere Pro',
    nameBn: 'অ্যাডোবি প্রিমিয়ার প্রো',
    type: 'software',
    level: 'Primary NLE',
    description: 'Long-form YouTube timelines, multi-cam sync, and narrative assembly.',
    iconName: 'Clapperboard',
    displayOrder: 8,
    published: true,
  },
  {
    id: 'software-after-effects',
    name: 'Adobe After Effects',
    nameBn: 'অ্যাডোবি আফটার ইফেক্টস',
    type: 'software',
    level: 'Motion & VFX',
    description: 'Custom typography, keyframe animation, transitions, and compositing.',
    iconName: 'Layers',
    displayOrder: 9,
    published: true,
  },
  {
    id: 'software-davinci-resolve',
    name: 'DaVinci Resolve',
    nameBn: 'ডাভিঞ্চি রিজলভ',
    type: 'software',
    level: 'Color & Finishing',
    description: 'Node-based color grading, shot matching, and final mastering.',
    iconName: 'Aperture',
    displayOrder: 10,
    published: true,
  },
  {
    id: 'software-photoshop',
    name: 'Adobe Photoshop',
    nameBn: 'অ্যাডোবি ফটোশপ',
    type: 'software',
    level: 'Thumbnails & Assets',
    description: 'High-CTR YouTube thumbnails, layered cutouts, and title graphics.',
    iconName: 'Image',
    displayOrder: 11,
    published: true,
  },
  {
    id: 'software-capcut',
    name: 'CapCut',
    nameBn: 'ক্যাপকাট',
    type: 'software',
    level: 'Rapid Short-Form',
    description: 'Fast turnaround vertical cuts, captions, and social-ready exports.',
    iconName: 'Smartphone',
    displayOrder: 12,
    published: true,
  },
];
