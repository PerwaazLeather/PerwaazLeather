// Small helpers and fixed content used by the storefront.
// Products, categories, contact details and delivery charges now live in the
// database and are edited in the admin panel (see lib/server/catalog.ts).

import type { DeliverySettings, StoreSettings } from "./types";

/** Used until the admin saves store settings for the first time. */
export const DEFAULT_STORE: StoreSettings = {
  address: "Kanpur, Uttar Pradesh, India",
  email: "export.parwaazleather@gmail.com",
  gstin: "09BCSPA9145B1ZK",
  // TODO: placeholder number from the design; replace with the real one.
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  instagramHandle: "",
  instagram: "",
  facebook: "",
  youtube: "",
  linkedin: "",
};

/** Used until the admin saves delivery settings for the first time. */
export const DEFAULT_DELIVERY: DeliverySettings = {
  flatFee: 0,
  freeAbove: 0,
  estimate: "Delivered across India in 5–7 working days",
};

/** Phone number as an international tel: link. */
export const telHref = (phone: string) => `tel:+91${phone.replace(/\D/g, "").slice(-10)}`;

/** Opens the shop's address in Google Maps. */
export const mapsLink = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Parwaaz Leather, ${address}`)}`;

export const whatsappLink = (
  number: string,
  message = "Hi Parwaaz Leather, I have a question about your leather goods.",
) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

export type NavLink = { label: string; href: string; menu?: "products" | "collections" };

export const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/shop", menu: "products" },
  { label: "Collections", href: "/collections", menu: "collections" },
  { label: "About Us", href: "/about" },
  { label: "Leather", href: "/leather" },
  { label: "Contact", href: "/contact" },
];

export const footerLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Our Products", href: "/shop" },
  { label: "Leather & Material", href: "/leather" },
  { label: "Contact", href: "/contact" },
];

export const catalogHref = "/contact?request=catalog";

export const categoryHref = (slug: string) => `/shop?category=${slug}`;

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const discountPercent = (price: number, mrp: number) =>
  mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

/** "leather-tote-bag" from "Leather Tote Bag!" */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
