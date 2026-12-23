// Editable text and photos for the home, about and contact pages.
// Stored in the settings table (keys "home", "about", "contact") and edited
// in the admin panel under Pages. The defaults are the launch content.

export const ICON_NAMES = ["hide", "hands", "shield", "gift", "leaf", "badge", "heart", "star", "pin", "phone", "mail", "verified", "box", "globe", "diamond", "layers", "scissors", "handshake", "sliders", "factory", "users"] as const;
export type IconName = (typeof ICON_NAMES)[number];

export type IconItem = { icon: IconName; title: string; text: string };
export type Photo = { src: string; alt: string };
export type LeatherColor = { name: string; hex: string };

export const HOME_SECTIONS = ["features", "categories", "featured", "craft", "colors", "why", "about", "testimonials", "contact", "instagram", "newsletter", "partner"] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

export const HOME_SECTION_LABELS: Record<HomeSection, string> = {
  features: "Highlights strip",
  categories: "Shop by category",
  featured: "Featured products",
  craft: "Our craft",
  colors: "Leather colours",
  why: "Why choose us",
  about: "About the company",
  partner: "Help banner",
  testimonials: "Customer reviews",
  contact: "Contact us",
  instagram: "Instagram photos",
  newsletter: "Stay updated",
};

export type HomeContent = {
  /** Section order below the hero banner. */
  order: HomeSection[];
  /** Sections switched off. */
  hidden: HomeSection[];
  features: IconItem[];
  categories: { title: string };
  featured: { title: string; buttonLabel: string };
  craft: { eyebrow: string; title: string; text: string; image: Photo; buttonLabel: string; points: IconItem[] };
  colors: { title: string; text: string; items: LeatherColor[] };
  testimonials: { title: string };
  contact: { eyebrow: string; title: string; text: string; showForm: boolean };
  instagram: { title: string; photos: Photo[] };
  newsletter: { title: string; text: string };
};

export type AboutContent = {
  intro: { eyebrow: string; title: string; text: string; image: Photo };
  story: { show: boolean; eyebrow: string; title: string; paragraphs: string[] };
  values: { show: boolean; eyebrow: string; title: string; items: IconItem[] };
  process: { show: boolean; eyebrow: string; title: string; steps: { title: string; text: string }[]; photos: Photo[] };
  visit: { show: boolean; eyebrow: string; title: string };
};

export type ContactContent = { title: string; text: string };

export type PageContent = { home: HomeContent; about: AboutContent; contact: ContactContent };

export const DEFAULT_HOME: HomeContent = {
  order: [...HOME_SECTIONS],
  // Not in the current design; can be switched on in the admin panel.
  hidden: ["testimonials", "contact", "instagram", "newsletter"],
  features: [
    { icon: "hide", title: "Genuine Buffalo Leather", text: "" },
    { icon: "hands", title: "Handcrafted Finish", text: "" },
    { icon: "shield", title: "Secure Payments", text: "" },
    { icon: "box", title: "Delivery Across India", text: "" },
  ],
  categories: { title: "Our Collections" },
  featured: { title: "Featured Products", buttonLabel: "" },
  craft: {
    eyebrow: "Our Craftsmanship",
    title: "Crafted in Genuine Buffalo Leather",
    text:
      "We use premium full grain buffalo leather, known for its strength, natural texture and long lasting performance. Every product is crafted with attention to detail by skilled artisans.",
    image: { src: "/images/duzberry/craft-stitching.png", alt: "Sewing machine stitching a seam in brown buffalo leather" },
    buttonLabel: "",
    points: [
      { icon: "diamond", title: "Durable & Long Lasting", text: "" },
      { icon: "layers", title: "Rich Natural Texture", text: "" },
      { icon: "scissors", title: "Precision Handcrafting", text: "" },
    ],
  },
  colors: {
    title: "Available Leather Colors",
    text: "A wide range of rich and premium leather shades to match your brand and product needs.",
    items: [
      { name: "Z Black", hex: "#141416" },
      { name: "Black", hex: "#34312f" },
      { name: "Tan Crunch", hex: "#b8642c" },
      { name: "Blue", hex: "#2c4f8c" },
      { name: "Maroon", hex: "#5f1a2b" },
      { name: "Brown", hex: "#7d5237" },
      { name: "Tan", hex: "#c0651a" },
      { name: "Olive", hex: "#76803f" },
      { name: "Green", hex: "#1f5a3c" },
      { name: "Blood Red", hex: "#871a1a" },
      { name: "Red", hex: "#c01f2e" },
      { name: "Teel", hex: "#1a6470" },
    ],
  },
  testimonials: { title: "What Our Customers Say" },
  contact: {
    eyebrow: "GET IN TOUCH",
    title: "We'd Love to Hear From You",
    text: "Questions about a product, an order or a custom piece? Call, WhatsApp or send us a message.",
    showForm: true,
  },
  instagram: {
    title: "Follow Us on Instagram",
    photos: [
      { src: "/images/duzberry/craft-stitching.png", alt: "Sewing machine stitching a seam in brown buffalo leather" },
      { src: "/images/duzberry/product-b3.png", alt: "Brown leather military backpack" },
      { src: "/images/duzberry/product-wc1.png", alt: "Open leather watch roll holding three watches" },
      { src: "/images/duzberry/product-h1.png", alt: "Brown leather handbag with front zips" },
      { src: "/images/duzberry/partner-leather-rolls.png", alt: "Rolls of brown and black leather" },
    ],
  },
  newsletter: { title: "Stay Updated", text: "Get new arrivals, exclusive offers and leather care tips." },
};

export const DEFAULT_ABOUT: AboutContent = {
  intro: {
    eyebrow: "About Parwaaz Leather",
    title: "Leather Goods Made to Last",
    text:
      "Parwaaz Leather makes premium buffalo leather goods in Kanpur, India. Every piece is cut, stitched and finished with care, so it looks good on day one and keeps getting better with use.",
    image: { src: "/images/duzberry/parwaaz-leather-tag.png", alt: "Leather tag embossed with the Parwaaz Leather logo beside rolls of leather" },
  },
  story: {
    show: true,
    eyebrow: "Our Story",
    title: "Leather goods for people who value quality",
    paragraphs: [
      "We are based in Kanpur, Uttar Pradesh, a city known for its leather industry. From here we make watch cases, backpacks, handbags and accessories in genuine buffalo leather.",
      "We sell straight to you, without middlemen, so you get genuine full grain leather at a fair price, packed carefully and delivered to your door.",
    ],
  },
  values: {
    show: true,
    eyebrow: "What We Stand For",
    title: "Why Customers Choose Us",
    items: [
      { icon: "shield", title: "Verified Quality", text: "Consistent and reliable product quality." },
      { icon: "hide", title: "Genuine Leather", text: "Full grain buffalo leather in every piece." },
      { icon: "hands", title: "Handcrafted", text: "Cut, stitched and finished by skilled artisans." },
      { icon: "box", title: "Safe Delivery", text: "Packed with care and shipped across India." },
    ],
  },
  process: {
    show: true,
    eyebrow: "Our Craft",
    title: "How every piece is made",
    steps: [
      { title: "Choosing the leather", text: "Hides are checked for thickness, grain and colour before they are used." },
      { title: "Cutting & shaping", text: "Patterns are cut carefully to make the most of each hide's best areas." },
      { title: "Stitching", text: "Panels are joined with strong thread, with extra care at handles and corners." },
      { title: "Finishing & checking", text: "Edges are smoothed, hardware is fitted, and each piece is inspected before packing." },
    ],
    photos: [{ src: "/images/duzberry/craft-stitching.png", alt: "Sewing machine stitching a seam in brown buffalo leather" }],
  },
  visit: { show: true, eyebrow: "Visit Us", title: "Find us in Kanpur" },
};

export const DEFAULT_CONTACT: ContactContent = {
  title: "Contact Us",
  text: "Questions about a product or an order? Call, WhatsApp or send us a message.",
};

// ---------- cleaning ----------
// Used when reading (to fill gaps with defaults) and when saving (to trim and
// cap everything the form sends). `isImage` decides which photo URLs are kept.

type Clean = { isImage: (v: unknown) => v is string };
const anyImage = (v: unknown): v is string => typeof v === "string" && v.length > 0;

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const str = (v: unknown, fallback: string, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const list = <T>(v: unknown, fallback: T[], max: number, each: (x: unknown, i: number) => T | null): T[] =>
  Array.isArray(v) ? v.slice(0, max).map(each).filter((x): x is T => x !== null) : fallback;

const iconItem = (v: unknown): IconItem | null => {
  const o = obj(v);
  const title = str(o.title, "", 60);
  if (!title) return null;
  return {
    icon: ICON_NAMES.includes(o.icon as IconName) ? (o.icon as IconName) : "hide",
    title,
    text: str(o.text, "", 200),
  };
};

const leatherColor = (v: unknown): LeatherColor | null => {
  const o = obj(v);
  const name = str(o.name, "", 40);
  const hex = str(o.hex, "", 7).toLowerCase();
  return name && /^#[0-9a-f]{6}$/.test(hex) ? { name, hex } : null;
};

const photo = (c: Clean) => (v: unknown): Photo | null => {
  const o = obj(v);
  return c.isImage(o.src) ? { src: o.src, alt: str(o.alt, "", 200) } : null;
};

const onePhoto = (v: unknown, fallback: Photo, c: Clean): Photo => photo(c)(v) ?? fallback;

export function cleanHome(input: unknown, c: Clean = { isImage: anyImage }): HomeContent {
  const v = obj(input);
  const d = DEFAULT_HOME;
  const isSection = (x: unknown): x is HomeSection => HOME_SECTIONS.includes(x as HomeSection);
  // Keep the saved order, then add any section that is new since it was saved.
  const saved = Array.isArray(v.order) ? [...new Set(v.order.filter(isSection))] : d.order;
  const order = [...saved, ...HOME_SECTIONS.filter((s) => !saved.includes(s))];
  const hidden = Array.isArray(v.hidden) ? [...new Set(v.hidden.filter(isSection))] : d.hidden;

  const craft = obj(v.craft);
  const colors = obj(v.colors);
  const contact = obj(v.contact);
  const insta = obj(v.instagram);
  const news = obj(v.newsletter);
  const featured = obj(v.featured);
  return {
    order,
    hidden,
    features: list(v.features, d.features, 8, iconItem),
    categories: { title: str(obj(v.categories).title, d.categories.title, 80) },
    featured: {
      title: str(featured.title, d.featured.title, 80),
      buttonLabel: str(featured.buttonLabel, d.featured.buttonLabel, 40),
    },
    craft: {
      eyebrow: str(craft.eyebrow, d.craft.eyebrow, 60),
      title: str(craft.title, d.craft.title, 120),
      text: str(craft.text, d.craft.text, 1000),
      image: onePhoto(craft.image, d.craft.image, c),
      buttonLabel: str(craft.buttonLabel, d.craft.buttonLabel, 40),
      points: list(craft.points, d.craft.points, 6, iconItem),
    },
    colors: {
      title: str(colors.title, d.colors.title, 80),
      text: str(colors.text, d.colors.text, 300),
      items: list(colors.items, d.colors.items, 36, leatherColor),
    },
    testimonials: { title: str(obj(v.testimonials).title, d.testimonials.title, 80) },
    contact: {
      eyebrow: str(contact.eyebrow, d.contact.eyebrow, 60),
      title: str(contact.title, d.contact.title, 120),
      text: str(contact.text, d.contact.text, 500),
      showForm: bool(contact.showForm, d.contact.showForm),
    },
    instagram: {
      title: str(insta.title, d.instagram.title, 80),
      photos: list(insta.photos, d.instagram.photos, 10, photo(c)),
    },
    newsletter: { title: str(news.title, d.newsletter.title, 80), text: str(news.text, d.newsletter.text, 300) },
  };
}

export function cleanAbout(input: unknown, c: Clean = { isImage: anyImage }): AboutContent {
  const v = obj(input);
  const d = DEFAULT_ABOUT;
  const intro = obj(v.intro);
  const story = obj(v.story);
  const values = obj(v.values);
  const proc = obj(v.process);
  const visit = obj(v.visit);
  return {
    intro: {
      eyebrow: str(intro.eyebrow, d.intro.eyebrow, 60),
      title: str(intro.title, d.intro.title, 120),
      text: str(intro.text, d.intro.text, 1000),
      image: onePhoto(intro.image, d.intro.image, c),
    },
    story: {
      show: bool(story.show, d.story.show),
      eyebrow: str(story.eyebrow, d.story.eyebrow, 60),
      title: str(story.title, d.story.title, 120),
      paragraphs: list(story.paragraphs, d.story.paragraphs, 8, (p) => str(p, "", 1500) || null),
    },
    values: {
      show: bool(values.show, d.values.show),
      eyebrow: str(values.eyebrow, d.values.eyebrow, 60),
      title: str(values.title, d.values.title, 120),
      items: list(values.items, d.values.items, 8, iconItem),
    },
    process: {
      show: bool(proc.show, d.process.show),
      eyebrow: str(proc.eyebrow, d.process.eyebrow, 60),
      title: str(proc.title, d.process.title, 120),
      steps: list(proc.steps, d.process.steps, 8, (s) => {
        const o = obj(s);
        const title = str(o.title, "", 80);
        return title ? { title, text: str(o.text, "", 300) } : null;
      }),
      photos: list(proc.photos, d.process.photos, 3, photo(c)),
    },
    visit: {
      show: bool(visit.show, d.visit.show),
      eyebrow: str(visit.eyebrow, d.visit.eyebrow, 60),
      title: str(visit.title, d.visit.title, 120),
    },
  };
}

export function cleanContact(input: unknown): ContactContent {
  const v = obj(input);
  return { title: str(v.title, DEFAULT_CONTACT.title, 80), text: str(v.text, DEFAULT_CONTACT.text, 500) };
}
