import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

let client: SupabaseClient | null = null;

/**
 * Supabase client with the secret key. Server only: it bypasses row level
 * security, so it must never reach the browser.
 */
export function db(): SupabaseClient {
  client ??= createClient(env.supabaseUrl, env.supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

const PAGE = 1000;

/**
 * Every row of a query. Supabase returns at most 1000 per request, so this
 * asks page by page. The query must have a fixed order (e.g. by id).
 */
export async function allRows<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const batch = must(await page(rows.length, rows.length + PAGE - 1)) ?? [];
    rows.push(...batch);
    if (batch.length < PAGE) return rows;
  }
}

/** Throws the Supabase error, if any, and returns the data (never null without an error). */
export function must<T>(res: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(res.error.message);
  return res.data as NonNullable<T>;
}
