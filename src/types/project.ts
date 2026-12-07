export const PROJECT_CATEGORIES = [
  'Web Applications',
  'Business Websites',
  'AI Projects',
  'Gaming Projects',
  'Tools & Utilities',
  'Other Projects',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type CategoryFilter = 'All Projects' | ProjectCategory;

export const FILTER_CATEGORIES: CategoryFilter[] = [
  'All Projects',
  ...PROJECT_CATEGORIES,
];

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  url: string;
  category: ProjectCategory;
  tags: string[];
  thumbnailUrl: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProjectFormInput {
  title: string;
  description: string;
  url: string;
  category: ProjectCategory;
  tags: string[];
  thumbnailUrl: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const PROJECT_CONSTRAINTS = {
  TITLE_MIN: 1,
  TITLE_MAX: 120,
  DESCRIPTION_MIN: 1,
  DESCRIPTION_MAX: 600,
  URL_MIN: 8,
  URL_MAX: 2048,
  URL_PATTERN: /^https?:\/\/.+/,
  THUMBNAIL_MAX: 2048,
  THUMBNAIL_PATTERN: /^(https?:\/\/|\/).+/,
  TAGS_MAX_COUNT: 8,
  TAG_MIN: 1,
  TAG_MAX: 32,
  SORT_MIN: 0,
  SORT_MAX: 1000000,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export const ADMIN_EMAILS = [
  'gullygroovy@gmail.com',
  'iampank3@gmail.com',
] as const;

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export const CONTACT_EMAIL = 'gullygroovy@gmail.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/techwithgroovy/';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_nature_space_1796553778376.jpg';
export const DEVELOPER_AVATAR_PATH = '/src/assets/images/developer_cosmic_portrait_1796553780384.jpg';

export const CATEGORY_DEFAULT_THUMBNAILS: Record<ProjectCategory, string> = {
  'Web Applications': '/src/assets/images/thumb_webapps_cloud_1796649319734.jpg',
  'Business Websites': '/src/assets/images/thumb_business_brand_1796649320489.jpg',
  'AI Projects': '/src/assets/images/thumb_ai_neural_1796649320596.jpg',
  'Gaming Projects': '/src/assets/images/thumb_gaming_arena_1796649322171.jpg',
  'Tools & Utilities': '/src/assets/images/thumb_tools_workflow_1796649319936.jpg',
  'Other Projects': '/src/assets/images/thumb_music_vibe_1796649319214.jpg',
};

export const CATEGORY_THUMBNAIL_VARIANTS: Record<ProjectCategory, readonly string[]> = {
  'Web Applications': [
    '/src/assets/images/thumb_webapps_cloud_1796649319734.jpg',
    '/src/assets/images/thumb_cat_webapps_1796556606292.jpg',
  ],
  'Business Websites': [
    '/src/assets/images/thumb_business_brand_1796649320489.jpg',
    '/src/assets/images/thumb_cat_business_1796556608295.jpg',
  ],
  'AI Projects': [
    '/src/assets/images/thumb_ai_neural_1796649320596.jpg',
    '/src/assets/images/thumb_cat_ai_1796556608285.jpg',
  ],
  'Gaming Projects': [
    '/src/assets/images/thumb_gaming_arena_1796649322171.jpg',
    '/src/assets/images/thumb_cat_gaming_1796556608923.jpg',
  ],
  'Tools & Utilities': [
    '/src/assets/images/thumb_tools_workflow_1796649319936.jpg',
    '/src/assets/images/thumb_cat_tools_1796556607442.jpg',
  ],
  'Other Projects': [
    '/src/assets/images/thumb_music_vibe_1796649319214.jpg',
    '/src/assets/images/thumb_cat_other_1796556608138.jpg',
  ],
};

export function getCategoryFallbackThumbnail(category: ProjectCategory, seed = ''): string {
  const variants = CATEGORY_THUMBNAIL_VARIANTS[category];
  if (!variants || variants.length === 0) {
    return CATEGORY_DEFAULT_THUMBNAILS[category];
  }
  const cleanSeed = seed.trim();
  if (!cleanSeed) {
    return variants[0];
  }
  let hash = 0;
  for (let i = 0; i < cleanSeed.length; i += 1) {
    hash = (hash * 31 + cleanSeed.charCodeAt(i)) >>> 0;
  }
  return variants[hash % variants.length];
}

export interface CuratedThumbnailPreset {
  label: string;
  url: string;
  category?: ProjectCategory;
}

export const CURATED_THUMBNAILS: readonly CuratedThumbnailPreset[] = [
  {
    label: 'Cloud Web Apps',
    category: 'Web Applications',
    url: '/src/assets/images/thumb_webapps_cloud_1796649319734.jpg',
  },
  {
    label: 'SaaS Hologram',
    category: 'Web Applications',
    url: '/src/assets/images/thumb_cat_webapps_1796556606292.jpg',
  },
  {
    label: 'Digital Flagship',
    category: 'Business Websites',
    url: '/src/assets/images/thumb_business_brand_1796649320489.jpg',
  },
  {
    label: 'Corporate Skyline',
    category: 'Business Websites',
    url: '/src/assets/images/thumb_cat_business_1796556608295.jpg',
  },
  {
    label: 'Future of AI',
    category: 'AI Projects',
    url: '/src/assets/images/thumb_ai_neural_1796649320596.jpg',
  },
  {
    label: 'Neural Core Lab',
    category: 'AI Projects',
    url: '/src/assets/images/thumb_cat_ai_1796556608285.jpg',
  },
  {
    label: 'Next-Gen Gaming',
    category: 'Gaming Projects',
    url: '/src/assets/images/thumb_gaming_arena_1796649322171.jpg',
  },
  {
    label: 'Hex Cyber Arena',
    category: 'Gaming Projects',
    url: '/src/assets/images/thumb_cat_gaming_1796556608923.jpg',
  },
  {
    label: 'Dev Workflow',
    category: 'Tools & Utilities',
    url: '/src/assets/images/thumb_tools_workflow_1796649319936.jpg',
  },
  {
    label: 'Cyber Gears Kit',
    category: 'Tools & Utilities',
    url: '/src/assets/images/thumb_cat_tools_1796556607442.jpg',
  },
  {
    label: 'Music Experience',
    category: 'Other Projects',
    url: '/src/assets/images/thumb_music_vibe_1796649319214.jpg',
  },
  {
    label: 'Orbital Portal',
    category: 'Other Projects',
    url: '/src/assets/images/thumb_cat_other_1796556608138.jpg',
  },
  {
    label: 'Cosmic Botanical Module',
    url: '/src/assets/images/thumb_cosmic_flora_1796553777782.jpg',
  },
  {
    label: 'Orbital Aurora Observatory',
    url: '/src/assets/images/thumb_orbital_observatory_1796553778599.jpg',
  },
  {
    label: 'Celestial Emerald Monolith',
    url: '/src/assets/images/thumb_emerald_monolith_1796553781040.jpg',
  },
  {
    label: 'Nocturnal Forest Sanctuary',
    url: '/src/assets/images/thumb_aurora_sanctuary_1796553780339.jpg',
  },
] as const;
