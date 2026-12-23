// Fills an empty database with the launch content from lib/static-data.ts,
// uploading its photos from public/images to ImageKit.
// Run after npm run db:apply: npm run db:seed
// Safe to run again: rows that already exist are left alone. After this the
// admin panel is the source of truth.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { staticCategories, staticHeroSlides, staticProducts } from "../lib/static-data.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_Secret_key;
const ikKey = process.env.IMAGEKIT_PRIVATE_KEY;
if (!url || !secret || !ikKey) throw new Error("Supabase and ImageKit keys must be set in .env");

const sb = createClient(url, secret, { auth: { persistSession: false } });
const DEFAULT_STOCK = 10;

const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

/** Uploads one photo and returns its ImageKit address. */
async function upload(localPath, folder) {
  const file = await readFile(path.join(process.cwd(), "public", localPath));
  const form = new FormData();
  form.append("file", new Blob([file]), path.basename(localPath));
  form.append("fileName", path.basename(localPath));
  form.append("folder", `/duzberry/${folder}`);
  form.append("useUniqueFileName", "false");
  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${ikKey}:`).toString("base64")}` },
    body: form,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`ImageKit upload failed for ${localPath}: ${json.message ?? res.status}`);
  console.log("  uploaded", localPath);
  return json.url;
}

/** Runs `fn` for every item, four at a time. */
async function each(items, fn) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) await fn(item);
    }),
  );
}

console.log("Categories");
const haveCat = new Set(must(await sb.from("categories").select("slug")).map((c) => c.slug));
await each(
  staticCategories.filter((c) => !haveCat.has(c.slug)),
  async (c) =>
    must(
      await sb
        .from("categories")
        .insert({ slug: c.slug, name: c.name, image: await upload(c.image, "categories"), sort_order: c.sortOrder }),
    ),
);
const catIds = new Map(must(await sb.from("categories").select("id, slug")).map((c) => [c.slug, c.id]));

console.log("Products");
const haveProd = new Set(must(await sb.from("products").select("slug")).map((p) => p.slug));
await each(
  staticProducts.filter((p) => !haveProd.has(p.slug)),
  async (p) =>
    must(
      await sb.from("products").insert({
        slug: p.slug,
        name: p.name,
        category_id: catIds.get(p.category) ?? null,
        images: await Promise.all(p.images.map((src) => upload(src, "products"))),
        price: p.price,
        mrp: p.mrp,
        stock: DEFAULT_STOCK,
        low_stock_at: p.lowStockAt,
        code: p.code,
        size: p.size,
        material: p.material,
        description: p.description,
        highlights: p.highlights,
        is_featured: p.featured,
        is_new: p.isNew,
        sort_order: p.sortOrder,
      }),
    ),
);

console.log("Hero");
if (must(await sb.from("hero_slides").select("id")).length === 0) {
  // Saved together, so a failed upload never leaves half the slides behind.
  const rows = await Promise.all(
    staticHeroSlides.map(async (s) => ({
      eyebrow: s.eyebrow,
      title: s.title,
      subtitle: s.subtitle,
      button_label: s.buttonLabel,
      button_href: s.buttonHref,
      image_desktop: await upload(s.imageDesktop, "hero"),
      image_mobile: await upload(s.imageMobile, "hero"),
      image_alt: s.imageAlt,
      sort_order: s.sortOrder,
    })),
  );
  must(await sb.from("hero_slides").insert(rows));
}

// Store details, delivery and page text use the defaults in lib/data.ts and
// lib/content.ts until they are saved in the admin.
console.log(`Done. New products start with ${DEFAULT_STOCK} in stock: set the real stock and prices in the admin panel.`);
