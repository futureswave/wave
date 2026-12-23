import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { decideApplication, parseReview } from "@/lib/admin/applications";
import { createServiceClient } from "@/lib/supabase";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;

  const review = parseReview(await req.json().catch(() => null));
  if (typeof review === "string") return NextResponse.json({ error: review }, { status: 400 });

  try {
    const result = await decideApplication(createServiceClient(), admin, (await params).id, review);
    return result.ok
      ? NextResponse.json({ success: true })
      : NextResponse.json({ error: result.error }, { status: result.status });
  } catch (e) {
    console.error("Application update error:", e);
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}
