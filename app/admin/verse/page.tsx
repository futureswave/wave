import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { VerseAdmin } from "@/components/admin/verse/VerseAdmin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verse · Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminVersePage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/admin/verse");

  return (
    <AdminShell admin={admin} active="/admin/verse" title="Verse" lead="Quests, proof reviews, XP adjustments and seasons. Every action is recorded in Activity.">
      <VerseAdmin />
    </AdminShell>
  );
}
