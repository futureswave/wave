import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import {
  LAYER_ORDER,
  getBuildableCategories,
  getVariants,
} from "@/lib/content/trait-layers";
import { GENDERS, VANTH_TYPES } from "@/lib/content/traits";
import { CharacterLab, type LabVariants } from "@/components/admin/CharacterLab";
import { AdminShell } from "@/components/admin/AdminShell";

// Never prerender or cache: the manifest below must only ever be rendered
// into a response for a request that carries a valid admin session.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Character Lab — VANTH Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLabPage() {
  const admin = await getAdmin();
  if (!admin) {
    redirect("/admin/login?next=/admin/lab");
  }

  const buildable = getBuildableCategories();
  const variants = {} as LabVariants;
  for (const { id: gender } of GENDERS) {
    variants[gender] = {};
    for (const category of buildable) {
      const byType: Partial<Record<(typeof VANTH_TYPES)[number], ReturnType<typeof getVariants>>> = {};
      for (const type of VANTH_TYPES) {
        const list = getVariants(gender, category, type);
        if (list.length) byType[type] = list;
      }
      variants[gender][category] = byType;
    }
  }

  return (
    <AdminShell admin={admin} active="/admin/lab">
      <CharacterLab data={{ variants, layerOrder: LAYER_ORDER, buildable }} />
    </AdminShell>
  );
}
