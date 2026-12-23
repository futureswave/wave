import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { TeamManager } from "@/components/admin/TeamManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team · Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminTeamPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/admin/team");
  if (admin.role !== "OWNER") redirect("/admin");

  return (
    <AdminShell admin={admin} active="/admin/team" title="Team" lead="Give each person their own sign-in, so the activity log shows who did what. Reviewers handle applications, codes and Verse. Owners also export applications, change mint settings and manage the team.">
      <TeamManager />
    </AdminShell>
  );
}
