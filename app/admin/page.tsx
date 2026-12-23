import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { listApplications } from "@/lib/admin/applications";
import { createServiceClient } from "@/lib/supabase";
import type { Application } from "@/components/admin/ApplicationRow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Applications · Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/admin");

  let applications: Application[] | null = null;
  try {
    applications = await listApplications(createServiceClient());
  } catch (e) {
    console.error("Admin page fetch error:", e);
  }

  return (
    <AdminShell admin={admin} active="/admin" title="Applications" lead="Approving makes the applicant a member with three invite codes. Withdrawing an approval stops their unused codes.">
      {applications ? (
        <AdminDashboard initial={applications} isOwner={admin.role === "OWNER"} />
      ) : (
        <p role="alert" className="text-sm text-red-300">
          The applications could not be loaded. Reload the page; if it keeps happening, check the database connection.
        </p>
      )}
    </AdminShell>
  );
}
