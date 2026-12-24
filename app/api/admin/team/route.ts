import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { SHARED_USERNAMES, hashPassword, requireAdmin } from "@/lib/admin-auth";
import { MIGRATION_MESSAGE, isMissingSchema, logAdmin } from "@/lib/admin/db";
import { createServiceClient } from "@/lib/supabase";

const newPassword = () => randomBytes(18).toString("base64url"); // 24 characters

function dbError(error: { code?: string }) {
  if (isMissingSchema(error)) return NextResponse.json({ error: MIGRATION_MESSAGE, migration: true }, { status: 503 });
  if (error.code === "23505") return NextResponse.json({ error: "That username is taken." }, { status: 409 });
  console.error("Team error:", error);
  return NextResponse.json({ error: "Database error." }, { status: 500 });
}

export async function GET() {
  const admin = await requireAdmin("OWNER");
  if (admin instanceof NextResponse) return admin;
  const { data, error } = await createServiceClient()
    .from("admin_users")
    .select("id, username, role, active, last_login_at, created_at")
    .order("created_at");
  return error ? dbError(error) : NextResponse.json({ users: data });
}

/** The generated password is returned once; only its hash is stored. */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin("OWNER");
  if (admin instanceof NextResponse) return admin;
  const body = await req.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
  if (!/^[a-z0-9_-]{3,32}$/.test(username) || SHARED_USERNAMES.includes(username)) {
    return NextResponse.json(
      { error: "Use 3 to 32 letters, numbers, - or _. \"owner\" and \"vanth-admin\" are reserved." },
      { status: 400 },
    );
  }
  const role = body.role === "OWNER" ? "OWNER" : "REVIEWER";
  const password = newPassword();
  const sb = createServiceClient();
  const { error } = await sb.from("admin_users").insert({ username, role, password_hash: await hashPassword(password) });
  if (error) return dbError(error);
  await logAdmin(sb, admin, "ADMIN_USER_CREATED", { username, role });
  return NextResponse.json({ username, password });
}

/** action: "disable" | "enable" | "reset". Disabling and resetting end the person's sessions. */
export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin("OWNER");
  if (admin instanceof NextResponse) return admin;
  const body = await req.json().catch(() => null);
  const action = body?.action;
  if (typeof body?.id !== "string" || !["disable", "enable", "reset"].includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const sb = createServiceClient();
  const { data: user, error } = await sb
    .from("admin_users")
    .select("username, session_version")
    .eq("id", body.id)
    .maybeSingle();
  if (error) return dbError(error);
  if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });

  const password = action === "reset" ? newPassword() : undefined;
  const { error: updateError } = await sb
    .from("admin_users")
    .update({
      ...(action === "reset" ? { password_hash: await hashPassword(password!) } : { active: action === "enable" }),
      session_version: user.session_version + 1,
    })
    .eq("id", body.id);
  if (updateError) return dbError(updateError);
  await logAdmin(sb, admin, `ADMIN_USER_${{ disable: "DISABLED", enable: "ENABLED", reset: "PASSWORD_RESET" }[action as string]}`, {
    username: user.username,
  });
  return NextResponse.json({ username: user.username, password });
}
