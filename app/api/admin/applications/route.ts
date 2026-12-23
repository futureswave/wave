import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { listApplications } from "@/lib/admin/applications";
import { createServiceClient } from "@/lib/supabase";

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  try {
    return NextResponse.json({ applications: await listApplications(createServiceClient()) });
  } catch (e) {
    console.error("Admin applications fetch error:", e);
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }
}
