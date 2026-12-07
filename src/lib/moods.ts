import { DailyUnlock, QuoteCategory, QuoteTier, SadnessLevel } from '../types';

export interface QuoteCategoryMeta {
  id: QuoteCategory;
  label: string;
  labelTl: string;
  shortDesc: string;
}

export const QUOTE_CATEGORIES: QuoteCategoryMeta[] = [
  {
    id: 'motivation',
    label: 'Motivation & Growth',
    labelTl: 'Pagsisikap',
    shortDesc: 'Courage to keep moving forward even when progress feels quiet.',
  },
  {
    id: 'love',
    label: 'In Love & Devotion',
    labelTl: 'Pag-ibig',
    shortDesc: 'Soft affection, choosing someone gently, and quiet devotion.',
  },
  {
    id: 'healing',
    label: 'Healing & Comfort',
    labelTl: 'Paghilom',
    shortDesc: 'Warm reassurance for bruised hearts and tender mornings.',
  },
  {
    id: 'work',
    label: 'Work & Quiet Hustle',
    labelTl: 'Trabaho',
    shortDesc: 'Dignity in tired mornings, honest labor, and building tomorrow.',
  },
  {
    id: 'heartbreak',
    label: 'Heartbreak & Letting Go',
    labelTl: 'Pagbitaw',
    shortDesc: 'Honest grace for endings, unspoken goodbyes, and moving on.',
  },
  {
    id: 'peace',
    label: 'Peace & Gratitude',
    labelTl: 'Kapayapaan',
    shortDesc: 'Stillness, breath, and noticing ordinary morning blessings.',
  },
  {
    id: 'poignant',
    label: 'Deep / Sad & Poignant',
    labelTl: 'Malalim at Malungkot',
    shortDesc: 'Bittersweet honesty for heavy days and silent strength.',
  },
];

export type SadnessIconName = 'sun' | 'cloud-sun' | 'cloud' | 'cloud-rain' | 'heart-crack';

export interface SadnessScaleMeta {
  level: SadnessLevel;
  label: string;
  labelTl: string;
  iconName: SadnessIconName;
  color: string;
  softBg: string;
}

export const SADNESS_SCALE: SadnessScaleMeta[] = [
  {
    level: 1,
    label: 'Bright',
    labelTl: 'Maaliwalas',
    iconName: 'sun',
    color: '#d97706',
    softBg: 'rgba(254, 243, 199, 0.78)',
  },
  {
    level: 2,
    label: 'Okay',
    labelTl: 'Ayos lang',
    iconName: 'cloud-sun',
    color: '#0284c7',
    softBg: 'rgba(224, 242, 254, 0.8)',
  },
  {
    level: 3,
    label: 'Tender',
    labelTl: 'Marupok',
    iconName: 'cloud',
    color: '#4f77a8',
    softBg: 'rgba(226, 232, 240, 0.8)',
  },
  {
    level: 4,
    label: 'Heavy',
    labelTl: 'Mabigat',
    iconName: 'cloud-rain',
    color: '#4338ca',
    softBg: 'rgba(224, 231, 255, 0.8)',
  },
  {
    level: 5,
    label: 'Deeply Sad',
    labelTl: 'Sobrang Lungkot',
    iconName: 'heart-crack',
    color: '#be123c',
    softBg: 'rgba(255, 228, 230, 0.82)',
  },
];

export function getSadnessMeta(level?: SadnessLevel | null): SadnessScaleMeta | null {
  if (!level) return null;
  return SADNESS_SCALE.find((item) => item.level === level) || null;
}

export function getUnlockTier(
  unlock?: Pick<DailyUnlock, 'isGolden' | 'isDiamond'> | null
): QuoteTier {
  if (!unlock) return 'daily';
  if (unlock.isDiamond) return 'diamond';
  if (unlock.isGolden) return 'golden';
  return 'daily';
}

export interface LetterCategoryPreset {
  id: string;
  label: string;
  color: string;
  softBg: string;
}

export const LETTER_CATEGORIES: LetterCategoryPreset[] = [
  {
    id: 'Dreams & Goals',
    label: 'Dreams & Goals',
    color: '#1d4ed8',
    softBg: 'rgba(219, 234, 254, 0.85)',
  },
  {
    id: 'Love',
    label: 'Love',
    color: '#be123c',
    softBg: 'rgba(255, 228, 230, 0.85)',
  },
  {
    id: 'Healing',
    label: 'Healing',
    color: '#0f766e',
    softBg: 'rgba(204, 251, 241, 0.85)',
  },
  {
    id: 'Work & Career',
    label: 'Work & Career',
    color: '#4338ca',
    softBg: 'rgba(224, 231, 255, 0.85)',
  },
  {
    id: 'Gratitude',
    label: 'Gratitude',
    color: '#b45309',
    softBg: 'rgba(254, 243, 199, 0.85)',
  },
  {
    id: 'Milestone',
    label: 'Milestone',
    color: '#0369a1',
    softBg: 'rgba(224, 242, 254, 0.85)',
  },
  {
    id: 'Personal',
    label: 'Personal',
    color: '#35577a',
    softBg: 'rgba(226, 232, 240, 0.85)',
  },
];

export function getLetterCategoryStyle(category?: string): {
  label: string;
  color: string;
  softBg: string;
} {
  const clean = (category || '').replace(/\s+/g, ' ').trim();
  if (!clean) {
    return {
      label: 'Personal',
      color: '#35577a',
      softBg: 'rgba(226, 232, 240, 0.85)',
    };
  }
  const preset = LETTER_CATEGORIES.find(
    (c) => c.label.toLowerCase() === clean.toLowerCase()
  );
  if (preset) {
    return { label: preset.label, color: preset.color, softBg: preset.softBg };
  }
  return {
    label: clean,
    color: '#6d28d9',
    softBg: 'rgba(237, 233, 254, 0.88)',
  };
}
