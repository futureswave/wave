import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { generateCode } from "@/lib/admin/codes";
import { chunk, fetchAll, isMissingSchema, logAdmin } from "@/lib/admin/db";
import { createServiceClient } from "@/lib/supabase";

const MAX_BATCH = 200;

type Row = {
  id: string; code: string; state: string; created_at: string; referrer_member_id: string | null;
  label?: string | null; created_by?: string | null;
};

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const sb = createServiceClient();
  const read = (columns: string) =>
    fetchAll<Row>((from, to) =>
      sb.from("access_codes").select(columns).order("created_at", { ascending: false }).order("id").range(from, to),
    );
  const base = "id, code, state, created_at, referrer_member_id";
  try {
    let labels = true;
    const codes = await read(`${base}, label, created_by`).catch((e) => {
      if (!isMissingSchema(e)) throw e;
      labels = false;
      return read(base);
    });
    return NextResponse.json({ codes, labels });
  } catch (e) {
    console.error("Codes fetch error:", e);
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}

/** Creates a batch of codes that belong to no member: for events, giveaways, partners. */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json().catch(() => null);
  const count = body?.count;
  if (!Number.isInteger(count) || count < 1 || count > MAX_BATCH) {
    return NextResponse.json({ error: `Choose between 1 and ${MAX_BATCH} codes.` }, { status: 400 });
  }
  const label = typeof body.label === "string" ? body.label.trim().slice(0, 80) || null : null;

  const sb = createServiceClient();
  const codes = [...new Set(Array.from({ length: count }, generateCode))];
  let { error } = await sb
    .from("access_codes")
    .insert(codes.map((code) => ({ code, state: "AVAILABLE", label, created_by: admin.name })));
  if (isMissingSchema(error)) {
    ({ error } = await sb.from("access_codes").insert(codes.map((code) => ({ code, state: "AVAILABLE" }))));
  }
  if (error) {
    console.error("Code creation error:", error);
    return NextResponse.json({ error: "Database error. No codes were created." }, { status: 500 });
  }
  await logAdmin(sb, admin, "CODES_CREATED", { count: codes.length, label });
  return NextResponse.json({ codes });
}

/** Revokes unused codes, or makes revoked ones usable again. Used codes are never touched. */
export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json().catch(() => null);
  const ids: unknown = body?.ids;
  const revoke = body?.action === "revoke";
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000 || !ids.every((i) => typeof i === "string")) {
    return NextResponse.json({ error: "Select 1 to 1000 codes." }, { status: 400 });
  }
  if (!revoke && body?.action !== "restore") return NextResponse.json({ error: "Invalid action." }, { status: 400 });

  const sb = createServiceClient();
  let count = 0;
  for (const part of chunk(ids as string[])) {
    const { data, error } = await sb
      .from("access_codes")
      .update({ state: revoke ? "REVOKED" : "AVAILABLE" })
      .in("id", part)
      .eq("state", revoke ? "AVAILABLE" : "REVOKED")
      .select("id");
    if (error) {
      console.error("Code update error:", error);
      return NextResponse.json({ error: `Database error after ${count} codes. Refresh to see the current state.` }, { status: 500 });
    }
    count += data.length;
  }
  await logAdmin(sb, admin, revoke ? "CODES_REVOKED" : "CODES_RESTORED", { count });
  return NextResponse.json({ count });
}
