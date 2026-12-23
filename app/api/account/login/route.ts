import { isEmail } from "@/lib/cart";
import { clearLimit, clientIp, overLimit } from "@/lib/server/rateLimit";
import { checkPassword, startCustomerSession } from "@/lib/server/session";
import { db } from "@/lib/server/supabase";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!isEmail(email) || !password) {
    return Response.json({ error: "Enter your email and password." }, { status: 400 });
  }

  // Counted before the password is checked, so many tries at once don't slip through.
  const ip = await clientIp();
  const over = await Promise.all([
    overLimit("login", `${ip}|${email}`, 10, 15),
    overLimit("login-email", email, 50, 15),
    overLimit("login-ip", ip, 100, 15),
  ]);
  if (over.some(Boolean)) {
    return Response.json({ error: "Too many tries. Please wait 15 minutes and try again." }, { status: 429 });
  }

  const { data: c } = await db()
    .from("customers")
    .select("id, password_hash, is_blocked")
    .eq("email", email)
    .maybeSingle();
  if (!c || !(await checkPassword(password, c.password_hash))) {
    return Response.json({ error: "Wrong email or password." }, { status: 401 });
  }
  if (c.is_blocked) {
    return Response.json({ error: "This account is blocked. Please contact us." }, { status: 403 });
  }

  await db().from("customers").update({ last_login_at: new Date().toISOString() }).eq("id", c.id);
  await clearLimit("login", `${ip}|${email}`);
  await startCustomerSession(c.id);
  return Response.json({ ok: true });
}
