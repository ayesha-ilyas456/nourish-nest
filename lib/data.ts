import type { Order, OrderStatus, Product } from './types';

/**
 * SAMPLE CATALOGUE.
 * Names, prices, weights and stock are placeholders so the shop has something to show.
 * Replace them from the admin dashboard (/admin/dashboard) with the real products and prices.
 */
const RAW: Omit<Product, 'images'>[] = [
  { id: 'p01', name: 'Classic Homemade Muesli', category: 'Muesli', weight: '500 g', price: 1450, stock: 24, isBestSelling: true, tags: ['quick', 'fibre', 'kids'],
    description: 'A loose, no-bake blend of rolled oats, nuts, seeds and dried fruit. Spoon it over milk or yogurt.',
    details: ['Serve with milk, yogurt or fruit', 'Store in an airtight jar', 'Contains nuts'] },
  { id: 'p02', name: 'Honey Almond Granola', category: 'Granola', weight: '400 g', price: 1650, stock: 18, isNew: true, isBestSelling: true, tags: ['crunchy', 'sweet', 'gift'],
    description: 'Oven-baked clusters of oats and almonds with a gentle honey sweetness and a proper crunch.',
    details: ['Great on yogurt or eaten by the handful', 'Store in an airtight jar', 'Contains nuts and honey'] },
  { id: 'p03', name: 'Fruit & Nut Muesli', category: 'Muesli', weight: '500 g', price: 1750, stock: 15, tags: ['sweet', 'fibre', 'gift'],
    description: 'Our muesli base with extra almonds, walnuts and chopped dried fruit for more to chew on.',
    details: ['Serve with milk or yogurt', 'Store in an airtight jar', 'Contains nuts'] },
  { id: 'p04', name: 'Berry Overnight Oats Mix', category: 'Overnight Oats', weight: '350 g', price: 1250, stock: 20, isNew: true, tags: ['quick', 'sweet', 'kids'],
    description: 'Oats, chia and dried berries in one jar. Add milk or yogurt in the evening, find breakfast ready in the morning.',
    details: ['Mix 4 tbsp with 1/2 cup milk, chill overnight', 'Keep dry mix sealed', 'Contains seeds'] },
  { id: 'p05', name: 'Cinnamon Apple Granola', category: 'Granola', weight: '400 g', price: 1550, discount: 10, stock: 12, isSale: true, tags: ['crunchy', 'sweet', 'kids'],
    description: 'Crunchy granola with warm cinnamon and pieces of dried apple.',
    details: ['Good with milk, yogurt or ice cream', 'Store in an airtight jar'] },
  { id: 'p06', name: 'Almonds', category: 'Nuts', weight: '500 g', price: 2400, stock: 30, isBestSelling: true, tags: ['protein', 'snack', 'crunchy'],
    description: 'Whole almonds for snacking, baking, or scattering over your breakfast bowl.',
    details: ['Store in a cool, dry place', 'Contains tree nuts'] },
  { id: 'p07', name: 'Walnut Halves', category: 'Nuts', weight: '500 g', price: 2600, stock: 14, tags: ['protein', 'snack', 'gift'],
    description: 'Walnut halves with a mild, slightly bitter flavour. Good in oats, salads and baking.',
    details: ['Store in a cool, dry place', 'Contains tree nuts'] },
  { id: 'p08', name: 'Cashew Nuts', category: 'Nuts', weight: '500 g', price: 2900, discount: 8, stock: 9, isSale: true, tags: ['snack', 'sweet', 'gift'],
    description: 'Buttery cashews, lovely roasted or straight from the jar.',
    details: ['Store in a cool, dry place', 'Contains tree nuts'] },
  { id: 'p09', name: 'Pistachios', category: 'Nuts', weight: '250 g', price: 2300, stock: 7, isNew: true, tags: ['snack', 'gift', 'crunchy'],
    description: 'Shelled pistachios for desserts, toppings and gifting.',
    details: ['Store in a cool, dry place', 'Contains tree nuts'] },
  { id: 'p10', name: 'Chia Seeds', category: 'Seeds', weight: '250 g', price: 950, stock: 26, tags: ['fibre', 'quick', 'protein'],
    description: 'Tiny seeds that thicken into a gel. Use in overnight oats, puddings and smoothies.',
    details: ['Soak in liquid for 10 to 15 minutes', 'Store sealed'] },
  { id: 'p11', name: 'Flax Seeds', category: 'Seeds', weight: '250 g', price: 600, stock: 6, tags: ['fibre', 'budget'],
    description: 'Golden flax seeds to grind over porridge, yogurt or into dough.',
    details: ['Grind just before use for best flavour', 'Store sealed'] },
  { id: 'p12', name: 'Pumpkin Seeds', category: 'Seeds', weight: '250 g', price: 1100, stock: 22, isBestSelling: true, tags: ['protein', 'snack', 'crunchy'],
    description: 'Green, crunchy pumpkin seeds for toppings and trail mixes.',
    details: ['Store in a cool, dry place'] },
  { id: 'p13', name: 'Dates', category: 'Dried Fruits', weight: '500 g', price: 2200, stock: 17, isNew: true, tags: ['sweet', 'snack', 'gift'],
    description: 'Soft, caramel-like dates. Eat them plain, stuff them with nuts, or blend into smoothies.',
    details: ['Store in a cool, dry place'] },
  { id: 'p14', name: 'Dried Apricots', category: 'Dried Fruits', weight: '500 g', price: 1500, discount: 12, stock: 11, isSale: true, tags: ['sweet', 'snack', 'budget'],
    description: 'Tangy-sweet apricots, chewy and good with oats and nuts.',
    details: ['Store in a cool, dry place'] },
  { id: 'p15', name: 'Dried Figs', category: 'Dried Fruits', weight: '400 g', price: 1800, stock: 5, tags: ['sweet', 'fibre', 'gift'],
    description: 'Plump dried figs with a honeyed flavour and crunchy seeds.',
    details: ['Store in a cool, dry place'] },
  { id: 'p16', name: 'Raisins', category: 'Dried Fruits', weight: '500 g', price: 1100, stock: 28, tags: ['sweet', 'budget', 'kids'],
    description: 'Everyday raisins for oats, rice, baking and trail mix.',
    details: ['Store in a cool, dry place'] },
];

// No photos yet: every product shows its jar illustration until a photo URL is added in the dashboard
export const PRODUCTS: Product[] = RAW.map((p) => ({ ...p, images: [] }));

// [daysAgo, customer, city, status, payment, [productId, qty][]]
type Seed = [number, string, string, OrderStatus, string, [string, number][]];
const SEEDS: Seed[] = [
  [0, 'Hira Malik', 'Lahore', 'Pending', 'COD', [['p02', 2], ['p10', 1]]],
  [0, 'Zainab Ali', 'Karachi', 'Pending', 'WhatsApp', [['p13', 1]]],
  [1, 'Maryam Qureshi', 'Islamabad', 'Confirmed', 'Bank Transfer', [['p01', 1], ['p06', 1]]],
  [2, 'Sana Iqbal', 'Lahore', 'Shipped', 'COD', [['p04', 3]]],
  [3, 'Areeba Khan', 'Faisalabad', 'Delivered', 'COD', [['p03', 1], ['p07', 1], ['p12', 1]]],
  [4, 'Noor Fatima', 'Sargodha', 'Delivered', 'COD', [['p06', 2]]],
  [5, 'Iqra Shah', 'Rawalpindi', 'Delivered', 'Bank Transfer', [['p02', 1], ['p16', 2]]],
  [6, 'Mahnoor Raza', 'Lahore', 'Delivered', 'COD', [['p01', 2]]],
  [7, 'Amna Sheikh', 'Multan', 'Delivered', 'WhatsApp', [['p09', 1], ['p13', 1]]],
  [8, 'Laiba Ahmed', 'Karachi', 'Delivered', 'COD', [['p05', 2], ['p10', 2]]],
  [9, 'Hafsa Butt', 'Lahore', 'Cancelled', 'COD', [['p08', 1]]],
  [10, 'Rabia Aslam', 'Islamabad', 'Delivered', 'COD', [['p02', 1], ['p12', 2]]],
  [11, 'Saba Nadeem', 'Gujranwala', 'Delivered', 'Bank Transfer', [['p01', 1], ['p03', 1]]],
  [12, 'Kinza Javed', 'Lahore', 'Delivered', 'COD', [['p14', 2], ['p15', 1]]],
  [13, 'Eman Tariq', 'Sialkot', 'Delivered', 'COD', [['p06', 1], ['p07', 1]]],
];

export function seedOrders(): Order[] {
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const now = Date.now();
  return SEEDS.map(([ago, customer, city, status, payment, lines], i) => {
    const items = lines.map(([pid, qty]) => {
      const p = byId.get(pid)!;
      const unitPrice = p.discount ? Math.round(p.price - (p.price * p.discount) / 100) : p.price;
      return { productId: pid, name: p.name, qty, unitPrice };
    });
    return {
      id: `NN${String(1015 - i).padStart(4, '0')}`,
      customer, city, status, payment, items, sample: true,
      phone: '03XX XXXXXXX',
      total: items.reduce((s, l) => s + l.qty * l.unitPrice, 0),
      date: new Date(now - ago * 86400000 - i * 600000).toISOString(),
    };
  });
}
