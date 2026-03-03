export const SITE_NAME = 'GlobalPriceView';
export const SITE_TAGLINE = 'India Edition';
export const SITE_DESCRIPTION =
  'Track live commodity prices across India – vegetables, metals, grains, fuel & more. View historical charts, price forecasts, and hyperlocal data for every state.';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://globalpriceview.in';

export const STATES = [
  { name: 'India', slug: 'india' },
  { name: 'Tamil Nadu', slug: 'tamil-nadu' },
  { name: 'Karnataka', slug: 'karnataka' },
  { name: 'Maharashtra', slug: 'maharashtra' },
  { name: 'Delhi', slug: 'delhi' },
] as const;

export const CITIES: Record<string, { name: string; slug: string }[]> = {
  'tamil-nadu': [
    { name: 'Chennai', slug: 'chennai' },
    { name: 'Coimbatore', slug: 'coimbatore' },
    { name: 'Madurai', slug: 'madurai' },
  ],
  karnataka: [
    { name: 'Bengaluru', slug: 'bengaluru' },
    { name: 'Mysuru', slug: 'mysuru' },
  ],
  maharashtra: [
    { name: 'Mumbai', slug: 'mumbai' },
    { name: 'Pune', slug: 'pune' },
  ],
  delhi: [{ name: 'New Delhi', slug: 'new-delhi' }],
};

export const CATEGORIES = [
  { name: 'Agriculture', slug: 'agriculture' },
  { name: 'Vegetables', slug: 'vegetables' },
  { name: 'Metals', slug: 'metals' },
  { name: 'Energy', slug: 'energy' },
  { name: 'Grains', slug: 'grains' },
  { name: 'Industrial Materials', slug: 'industrial-materials' },
] as const;

export const STATE_MAP: Record<string, string> = {};
STATES.forEach((s) => {
  STATE_MAP[s.slug] = s.name;
});

export const CATEGORY_MAP: Record<string, string> = {};
CATEGORIES.forEach((c) => {
  CATEGORY_MAP[c.slug] = c.name;
});

export function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}
