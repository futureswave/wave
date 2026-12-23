import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { CodesManager } from "@/components/admin/CodesManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Codes · Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminCodesPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/admin/codes");

  return (
    <AdminShell admin={admin} active="/admin/codes" title="Access codes" lead="One code opens one application. Create a batch for each place you share them, so you can see which one brings people in.">
      <CodesManager />
    </AdminShell>
  );
}
