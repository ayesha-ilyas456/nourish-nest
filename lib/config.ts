export const BRAND = {
  name: 'Nourish Nest',
  by: 'by Bano',
  tagline: 'Homemade Breakfast Blends, Nuts, Seeds & Dried Fruits',
};

// Replace with the real number (digits only, with country code) in .env.local
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923000000000';
// Optional public contact email, shown in the footer and on /about when set
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || '';
export const INSTAGRAM = 'https://www.instagram.com/nourishnestbybano/';

export const FREE_SHIPPING_FROM = 5000;
export const SHIPPING_FEE = 250;

export interface Group {
  slug: string;
  label: string;
  blurb: string;
}

export interface Category {
  name: string;
  slug: string;
  group: string; // Group.slug
  blurb: string;
}

// The two top-level menus of the shop
export const GROUPS: Group[] = [
  { slug: 'breakfast-blends', label: 'Homemade Breakfast Blends', blurb: 'Muesli, granola and oat mixes, ready for a bowl of milk or yogurt.' },
  { slug: 'nuts-seeds-dried-fruits', label: 'Nuts, Seeds & Dried Fruits', blurb: 'Pantry staples for snacking, baking and topping your breakfast.' },
];

export const CATEGORIES: Category[] = [
  { name: 'Muesli', slug: 'muesli', group: 'breakfast-blends', blurb: 'Oats, nuts, seeds and fruit, no baking needed.' },
  { name: 'Granola', slug: 'granola', group: 'breakfast-blends', blurb: 'Baked clusters with a golden crunch.' },
  { name: 'Overnight Oats', slug: 'overnight-oats', group: 'breakfast-blends', blurb: 'Mix, chill, eat. Breakfast sorted the night before.' },
  { name: 'Nuts', slug: 'nuts', group: 'nuts-seeds-dried-fruits', blurb: 'Almonds, walnuts, cashews and pistachios.' },
  { name: 'Seeds', slug: 'seeds', group: 'nuts-seeds-dried-fruits', blurb: 'Chia, flax and pumpkin seeds.' },
  { name: 'Dried Fruits', slug: 'dried-fruits', group: 'nuts-seeds-dried-fruits', blurb: 'Dates, apricots, figs and raisins.' },
];

// Special collections that are not real categories
export const COLLECTIONS: Record<string, string> = {
  'new-arrivals': 'New Arrivals',
  'best-sellers': 'Best Sellers',
  sale: 'Sale',
};

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const groupBySlug = (slug: string) => GROUPS.find((g) => g.slug === slug);
export const categoriesInGroup = (groupSlug: string) => CATEGORIES.filter((c) => c.group === groupSlug);
