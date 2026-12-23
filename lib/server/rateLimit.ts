import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { env } from "./env";
import { db } from "./supabase";

// Slows down password guessing and form spam. Counts live in the database
// (rate_hit in schema.sql), so they hold across server instances. Keys are
// hashed: no email or IP address is stored.

const hashed = (kind: string, id: string) =>
  `${kind}:${createHmac("sha256", env.jwtSecret).update(id).digest("hex").slice(0, 32)}`;

/** The visitor's IP address, as reported by the host. */
export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** Counts one try and says whether it is over `max` within `minutes`. */
export async function overLimit(kind: string, id: string, max: number, minutes: number) {
  const { data, error } = await db().rpc("rate_hit", { p_key: hashed(kind, id), p_seconds: minutes * 60 });
  if (error) {
    // A broken counter must not lock everyone out.
    console.error("Rate limit check failed", error);
    return false;
  }
  return Number(data) > max;
}

/** Forgets the tries, after a correct login. */
export async function clearLimit(kind: string, id: string) {
  await db().from("rate_limits").delete().eq("key", hashed(kind, id));
}
