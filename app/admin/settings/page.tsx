import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { MintSettingsForm } from "@/components/admin/MintSettingsForm";
import { getMintSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mint settings · Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminSettingsPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/admin/settings");
  if (admin.role !== "OWNER") redirect("/admin");

  const settings = await getMintSettings();

  return (
    <AdminShell admin={admin} active="/admin/settings" title="Mint settings" lead="Published on the homepage, the FAQ and Official Links.">
      <MintSettingsForm initial={settings} />
    </AdminShell>
  );
}
