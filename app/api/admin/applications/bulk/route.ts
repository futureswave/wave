import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { decideApplication, parseReview } from "@/lib/admin/applications";
import { createServiceClient } from "@/lib/supabase";

// Each decision takes several queries, so the panel sends large selections in batches of this size.
const MAX = 20;

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;

  const body = await req.json().catch(() => null);
  const ids: unknown = body?.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX || !ids.every((i) => typeof i === "string")) {
    return NextResponse.json({ error: `Send 1 to ${MAX} applications at a time.` }, { status: 400 });
  }
  const review = parseReview({ status: body.status });
  if (typeof review === "string") return NextResponse.json({ error: review }, { status: 400 });

  const sb = createServiceClient();
  const updated: string[] = [];
  const failed: { id: string; error: string }[] = [];
  for (const id of ids as string[]) {
    try {
      const result = await decideApplication(sb, admin, id, review);
      if (result.ok) updated.push(id);
      else failed.push({ id, error: result.error });
    } catch (e) {
      console.error("Bulk decision error:", id, e);
      failed.push({ id, error: "Database error." });
    }
  }
  return NextResponse.json({ updated, failed });
}
