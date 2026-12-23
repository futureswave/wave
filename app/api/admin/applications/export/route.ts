import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { listApplications } from "@/lib/admin/applications";
import { logAdmin } from "@/lib/admin/db";
import { toCsv } from "@/lib/csv";
import { createServiceClient } from "@/lib/supabase";

/** `type=wallets`: approved wallets, one per line, for a mint allowlist. `type=full`: every application. */
export async function GET(req: NextRequest) {
  const admin = await requireAdmin("OWNER");
  if (admin instanceof NextResponse) return admin;

  const type = req.nextUrl.searchParams.get("type") === "full" ? "full" : "wallets";
  const sb = createServiceClient();
  let apps;
  try {
    apps = await listApplications(sb);
  } catch (e) {
    console.error("Export error:", e);
    return NextResponse.json({ error: "Database error." }, { status: 500 });
  }

  const approved = apps.filter((a) => a.status === "APPROVED");
  const csv =
    type === "wallets"
      ? toCsv(["wallet"], approved.map((a) => [a.applicant_wallet]))
      : toCsv(
          ["wallet", "x", "discord", "status", "score", "code", "invited_by", "applied_at", "notes"],
          apps.map((a) => [
            a.applicant_wallet, a.twitter_handle, a.discord_handle, a.status, a.committee_score,
            a.access_codes?.code, a.referrer_wallet, a.created_at, a.committee_notes,
          ]),
        );
  const count = type === "wallets" ? approved.length : apps.length;
  await logAdmin(sb, admin, "APPLICATIONS_EXPORTED", { type, count });

  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vanth-${type === "wallets" ? "allowlist" : "applications"}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
