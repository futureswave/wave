import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { confirmPassword, requireAdmin } from "@/lib/admin-auth";
import { MIGRATION_MESSAGE, isMissingSchema, logAdmin } from "@/lib/admin/db";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import type { MintSettings } from "@/lib/site-settings";
import { createServiceClient } from "@/lib/supabase";

const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin("OWNER");
  if (admin instanceof NextResponse) return admin;
  if (!(await rateLimit(getClientIp(req.headers), { namespace: "admin-settings", max: 10, windowMs: 10 * 60 * 1000 }))) {
    return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const next: MintSettings = {
    mintDate: text(body?.mintDate, 40),
    supply: text(body?.supply, 40),
    mintVenue: text(body?.mintVenue, 60),
    mintUrl: text(body?.mintUrl, 300),
  };
  if (next.mintDate) {
    const time = Date.parse(next.mintDate);
    if (Number.isNaN(time)) return NextResponse.json({ error: "The mint date is not valid." }, { status: 400 });
    next.mintDate = new Date(time).toISOString();
  }
  if (next.mintUrl && (!URL.canParse(next.mintUrl) || new URL(next.mintUrl).protocol !== "https:")) {
    return NextResponse.json({ error: "The mint link must be a full https:// address." }, { status: 400 });
  }

  // Visitors send funds through what is saved here, so an open session alone is not enough.
  if (!(await confirmPassword(admin, body?.password))) {
    return NextResponse.json({ error: "Your password is not correct." }, { status: 403 });
  }

  const sb = createServiceClient();
  const { data: before } = await sb.from("site_settings").select("value").eq("key", "mint").maybeSingle();
  const { error } = await sb
    .from("site_settings")
    .upsert({ key: "mint", value: next, updated_by: admin.name, updated_at: new Date().toISOString() });
  if (error) {
    if (isMissingSchema(error)) return NextResponse.json({ error: MIGRATION_MESSAGE }, { status: 503 });
    console.error("Settings error:", error);
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
  await logAdmin(sb, admin, "MINT_SETTINGS_UPDATED", { from: before?.value ?? null, to: next });
  for (const path of ["/", "/social", "/faq"]) revalidatePath(path);
  return NextResponse.json({ settings: next });
}
