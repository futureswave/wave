import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, SHARED_USERNAMES, TOKEN_TTL_MS, signAdminToken, verifyPassword } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

/** Upper bound on what we feed into scrypt. */
const MAX_PASSWORD_LENGTH = 256;

const invalid = () => NextResponse.json({ error: "Invalid sign-in." }, { status: 401 });

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  if (!(await rateLimit(ip, { namespace: "admin-login", max: 5, windowMs: 10 * 60 * 1000 }))) {
    return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
  }

  let password: unknown;
  let username: unknown;
  try {
    ({ password, username } = await req.json());
  } catch {
    return invalid();
  }
  if (typeof password !== "string" || !password || password.length > MAX_PASSWORD_LENGTH) {
    return invalid();
  }

  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (!storedHash) {
    console.error("ADMIN_PASSWORD_HASH is not set — admin login is disabled.");
    return invalid();
  }

  // No username: the shared owner password. Otherwise a personal account.
  const typed = typeof username === "string" ? username.trim().toLowerCase() : "";
  const name = SHARED_USERNAMES.includes(typed) ? "" : typed;
  const sb = createServiceClient();
  let user: { id: string; password_hash: string; session_version: number } | null = null;
  if (name) {
    const { data } = await sb
      .from("admin_users")
      .select("id, password_hash, session_version")
      .eq("username", name)
      .eq("active", true)
      .maybeSingle();
    user = data;
  }

  // An unknown username costs the same work as a wrong password, so timing does not reveal it.
  const matches = await verifyPassword(password, user?.password_hash ?? storedHash);
  if (!matches || (name && !user)) return invalid();

  if (user) {
    await sb.from("admin_users").update({ last_login_at: new Date().toISOString() }).eq("id", user.id);
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, signAdminToken(user ?? undefined), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: Math.floor(TOKEN_TTL_MS / 1000),
    path: "/",
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
