"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isEmail, normalisePhone } from "@/lib/cart";
import { TAGS } from "@/lib/server/catalog";
import { env } from "@/lib/server/env";
import { sendTestOrderEmail, type NotificationSettings } from "@/lib/server/notifications";
import { clearLimit, clientIp, overLimit } from "@/lib/server/rateLimit";
import { endAdminSession, requireAdmin, sameText, startAdminSession } from "@/lib/server/session";
import { db, must } from "@/lib/server/supabase";
import type { DeliverySettings, StoreSettings } from "@/lib/types";
import { cleanAbout, cleanContact, cleanHome } from "@/lib/content";
import { attempt, fail, int, isImageUrl, text, type ActionResult } from "./shared";

// ---------- login ----------

export async function adminLogin(email: string, password: string): Promise<ActionResult> {
  // Small delay makes password guessing slower.
  await new Promise((r) => setTimeout(r, 400));
  let expectedEmail: string, expectedPassword: string;
  try {
    expectedEmail = env.adminEmail;
    expectedPassword = env.adminPassword;
    void env.jwtSecret;
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Admin login is not set up.");
  }
  const ip = await clientIp();
  if (await overLimit("admin-login", ip, 10, 15)) return fail("Too many tries. Please wait 15 minutes and try again.");
  const okEmail = sameText(text(email, 200).toLowerCase(), expectedEmail);
  const okPassword = sameText(typeof password === "string" ? password : "", expectedPassword);
  if (!okEmail || !okPassword) return fail("Wrong email or password.");
  await clearLimit("admin-login", ip);
  await startAdminSession();
  return { ok: true };
}

export async function adminLogout() {
  await endAdminSession();
  redirect("/admin/login");
}

// ---------- reviews ----------

export async function setReviewStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    if (!["pending", "approved", "rejected"].includes(status)) return fail("Unknown status.");
    const patch = status === "approved" ? { status } : { status, is_featured: false };
    must(await db().from("reviews").update(patch).eq("id", id));
    updateTag(TAGS.reviews);
    return { ok: true };
  });
}

export async function setReviewFeatured(id: string, featured: boolean): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    // Only approved reviews can be shown on the homepage.
    must(await db().from("reviews").update({ is_featured: !!featured }).eq("id", id).eq("status", "approved"));
    updateTag(TAGS.reviews);
    return { ok: true };
  });
}

export async function deleteReview(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("reviews").delete().eq("id", id));
    updateTag(TAGS.reviews);
    return { ok: true };
  });
}

// ---------- inquiries ----------

export async function setInquiryStatus(id: string, status: "unresolved" | "resolved"): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    if (status !== "unresolved" && status !== "resolved") return fail("Unknown status.");
    must(await db().from("inquiries").update({ status }).eq("id", id));
    refresh();
    return { ok: true };
  });
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    must(await db().from("inquiries").delete().eq("id", id));
    refresh();
    return { ok: true };
  });
}

// ---------- settings ----------

/** Format and check digit of a GST number, so a typo never reaches the receipts. */
const isGstin = (v: string) => {
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v)) return false;
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const sum = [...v.slice(0, 14)].reduce((s, ch, i) => {
    const p = chars.indexOf(ch) * (i % 2 ? 2 : 1);
    return s + Math.floor(p / 36) + (p % 36);
  }, 0);
  return chars[(36 - (sum % 36)) % 36] === v[14];
};

const url = (v: unknown) => {
  const s = text(v, 300);
  return !s || /^https:\/\//.test(s) ? s : null;
};

export async function saveStoreSettings(input: StoreSettings): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const phone = normalisePhone(text(input.phone, 20));
    const whatsapp = text(input.whatsapp, 20).replace(/\D/g, "");
    const email = text(input.email, 120);
    if (!phone) return fail("Enter a valid 10-digit phone number.");
    if (!/^\d{11,15}$/.test(whatsapp)) return fail("Enter the WhatsApp number with country code, e.g. 919876543210.");
    if (!isEmail(email)) return fail("Enter a valid email address.");
    const gstin = text(input.gstin, 20).replace(/\s/g, "").toUpperCase();
    if (gstin && !isGstin(gstin)) return fail("This GSTIN is not valid. Check it against your GST certificate.");
    const links = {
      instagram: url(input.instagram),
      facebook: url(input.facebook),
      youtube: url(input.youtube),
      linkedin: url(input.linkedin),
    };
    if (Object.values(links).some((v) => v === null)) return fail("Social links must start with https://");
    const value: StoreSettings = {
      phone,
      whatsapp,
      email,
      address: text(input.address, 300),
      gstin,
      instagramHandle: text(input.instagramHandle, 60).replace(/^@/, ""),
      instagram: links.instagram ?? "",
      facebook: links.facebook ?? "",
      youtube: links.youtube ?? "",
      linkedin: links.linkedin ?? "",
    };
    must(await db().from("settings").upsert({ key: "store", value }));
    updateTag(TAGS.settings);
    return { ok: true };
  });
}

export async function saveDeliverySettings(input: DeliverySettings): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const flatFee = int(input.flatFee, 0, 100_000);
    const freeAbove = int(input.freeAbove, 0, 10_000_000);
    if (flatFee === null) return fail("Enter a valid delivery charge (0 for free delivery).");
    if (freeAbove === null) return fail("Enter a valid amount for free delivery (0 to turn it off).");
    const value: DeliverySettings = { flatFee, freeAbove, estimate: text(input.estimate, 150) };
    must(await db().from("settings").upsert({ key: "delivery", value }));
    updateTag(TAGS.settings);
    return { ok: true };
  });
}

export async function saveNotificationSettings(input: NotificationSettings): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const orderEmail = text(input?.orderEmail, 120).toLowerCase();
    if (!isEmail(orderEmail)) return fail("Enter a valid email address for order emails.");
    const value: NotificationSettings = { orderEmail, orderEmailsOn: input?.orderEmailsOn !== false };
    must(await db().from("settings").upsert({ key: "notifications", value }));
    refresh();
    return { ok: true };
  });
}

export async function sendTestNotification(to: string): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const email = text(to, 120).toLowerCase();
    if (!isEmail(email)) return fail("Enter a valid email address first.");
    try {
      await sendTestOrderEmail(email);
    } catch (e) {
      console.error("Test email failed", e);
      return fail("The email could not be sent. Check the Brevo settings in .env.");
    }
    return { ok: true };
  });
}

// ---------- page content (home, about, contact) ----------

export async function savePageContent(page: "home" | "about" | "contact", input: unknown): Promise<ActionResult> {
  return attempt(async () => {
    await requireAdmin();
    const opts = { isImage: isImageUrl };
    let value;
    if (page === "home") {
      value = cleanHome(input, opts);
      if (!value.contact.title) return fail("The contact section needs a heading.");
    } else if (page === "about") {
      value = cleanAbout(input, opts);
      if (!value.intro.title) return fail("The About page needs a main heading.");
    } else if (page === "contact") {
      value = cleanContact(input);
      if (!value.title) return fail("The Contact page needs a heading.");
    } else {
      return fail("Unknown page.");
    }
    must(await db().from("settings").upsert({ key: page, value }));
    updateTag(TAGS.settings);
    return { ok: true };
  });
}
