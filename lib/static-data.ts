// Launch content shown while Supabase is not connected. As soon as the Supabase
// keys are in .env, lib/server/catalog.ts reads the database instead.
// Photos are in public/images/duzberry; replace a file (same name) to change it.

import type { Category, HeroSlide, Product } from "./types";

const img = (name: string) => `/images/duzberry/${name}.png`;

const category = (slug: string, name: string, sortOrder: number): Category => ({
  id: slug,
  slug,
  name,
  image: img(`collection-${slug}`),
  sortOrder,
  isActive: true,
});

export const staticCategories: Category[] = [
  category("watch-cases", "Watch Cases", 1),
  category("backpacks", "Backpacks", 2),
  category("handbags", "Handbags", 3),
  category("accessories", "Accessories", 4),
];

type Item = Pick<Product, "name" | "category" | "description"> & {
  code: string;
  size: string;
  material: string;
  price: number;
  mrp: number;
};

// TODO: placeholder prices (in ₹). Replace with real prices, or set them in the admin once the database is connected.
const items: Item[] = [
  {
    code: "WC1",
    name: "Watch Case",
    category: "watch-cases",
    size: "7 Inch (Custom also)",
    material: "Genuine Buffalo Leather",
    price: 2499,
    mrp: 3299,
    description: "A cylindrical leather watch roll with soft, cushioned slots that keep three watches safe at home or on the move.",
  },
  {
    code: "WC2",
    name: "Watch Case",
    category: "watch-cases",
    size: "8 Inch (Custom also)",
    material: "Genuine Buffalo Leather",
    price: 2799,
    mrp: 3599,
    description: "A longer leather watch roll with a wrap-over flap and buckle strap, made for collectors and travellers.",
  },
  {
    code: "B1",
    name: "Becky Rolltop Backpack",
    category: "backpacks",
    size: "15L x 22H inches",
    material: "Full Grain Buffalo Leather",
    price: 6999,
    mrp: 8999,
    description: "A roomy rolltop backpack with twin buckle straps and a front pocket, built from full grain buffalo leather.",
  },
  {
    code: "B3",
    name: "Tuff Military Backpack",
    category: "backpacks",
    size: "11W x 24H inches",
    material: "Full Grain Buffalo Leather",
    price: 7499,
    mrp: 9499,
    description: "A rugged military-style backpack with side pockets, buckle straps and reinforced stitching.",
  },
  // TODO: sample pieces so every collection has something to show. Replace with real products.
  {
    code: "H1",
    name: "Classic Zip Handbag",
    category: "handbags",
    size: "Custom sizes available",
    material: "Full Grain Buffalo Leather",
    price: 4999,
    mrp: 6499,
    description: "A structured handbag with rolled handles, twin front zips and a detachable shoulder strap.",
  },
  {
    code: "H2",
    name: "Everyday Tote Handbag",
    category: "handbags",
    size: "Custom sizes available",
    material: "Full Grain Buffalo Leather",
    price: 3999,
    mrp: 4999,
    description: "An open, easy-to-carry tote handbag in soft buffalo leather for daily use.",
  },
  {
    code: "A1",
    name: "Bifold Wallet",
    category: "accessories",
    size: "Custom sizes available",
    material: "Genuine Buffalo Leather",
    price: 1299,
    mrp: 1699,
    description: "A slim bifold wallet with neat edges and even stitching, made to fit your pocket and last for years.",
  },
  {
    code: "A2",
    name: "Leather Key Ring",
    category: "accessories",
    size: "Custom sizes available",
    material: "Genuine Buffalo Leather",
    price: 499,
    mrp: 699,
    description: "A simple leather key ring with brass hardware, a simple, lasting gift.",
  },
];

export const staticProducts: Product[] = items.map(({ code, size, material, price, mrp, ...p }, i) => ({
  ...p,
  id: code,
  slug: `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${code.toLowerCase()}`,
  categoryId: p.category,
  images: [img(`product-${code.toLowerCase()}`)],
  code,
  size,
  material,
  price,
  mrp,
  stock: 20,
  lowStockAt: 3,
  colors: [],
  highlights: ["Genuine buffalo leather that ages beautifully", "Hand-finished edges and strong stitching", "Built for everyday use"],
  featured: true,
  isNew: false,
  isActive: true,
  sortOrder: i,
  rating: 0,
  reviews: 0,
}));

const slide = (id: string, title: string, subtitle: string, image: string, imageAlt: string, sortOrder: number): HeroSlide => ({
  id,
  eyebrow: "Premium Leather Goods",
  title,
  subtitle,
  buttonLabel: "Explore Collections",
  buttonHref: "/shop",
  imageDesktop: img(image),
  // 3:4 phone photo, saved as <image>-mobile.png next to the 3:2 desktop one.
  imageMobile: img(`${image}-mobile`),
  imageAlt,
  sortOrder,
  isActive: true,
});

export const staticHeroSlides: HeroSlide[] = [
  slide(
    "handbag",
    "Handcrafted Leather Goods, *Made to Last*",
    "Premium buffalo leather goods, crafted with timeless design, durability and superior quality.",
    "hero-handbag",
    "Brown buffalo leather handbag on a wooden table with rolls of leather behind it",
    1,
  ),
  slide(
    "backpack",
    "Rugged Backpacks, *Built to Last*",
    "Full grain buffalo leather backpacks with strong stitching and solid hardware.",
    "hero-backpack",
    "Brown leather backpack with buckle straps",
    2,
  ),
  slide(
    "watch-case",
    "Watch Cases for *Fine Collections*",
    "Leather watch rolls that keep your watches safe, at home or on the move. A great gift too.",
    "hero-watch-case",
    "Open leather watch roll holding three watches",
    3,
  ),
];
