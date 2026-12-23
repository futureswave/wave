import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { createServiceClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Activity · Admin",
  robots: { index: false, follow: false, nocache: true },
};

/** {"from":"PENDING","count":3} -> "from: PENDING · count: 3". Empty values are left out. */
function describe(details: Record<string, unknown>): string {
  return Object.entries(details)
    .filter(([, v]) => v !== null && v !== "")
    .map(([k, v]) => `${k.replaceAll("_", " ")}: ${typeof v === "object" ? `(${describe(v as Record<string, unknown>)})` : v}`)
    .join(" · ");
}

export default async function AdminActivityPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login?next=/admin/activity");

  const { data: events, error } = await createServiceClient()
    .from("audit_events")
    .select("id, event_type, metadata, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) console.error("Activity fetch error:", error);

  return (
    <AdminShell admin={admin} active="/admin/activity" title="Activity" lead="The latest 200 actions, newest first. Times are UTC.">
      {error && <p role="alert" className="text-sm text-red-300">The activity log could not be loaded. Reload the page.</p>}
      {events?.length === 0 && <p className="text-sm text-white/60">Nothing has been recorded yet.</p>}
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {(events ?? []).map((event) => {
          const { actor, ip_hash: _hidden, ...details } = (event.metadata ?? {}) as Record<string, unknown>;
          return (
            <li key={event.id} className="grid gap-x-6 gap-y-1 py-3 text-sm sm:grid-cols-[10rem_8rem_1fr]">
              <time dateTime={event.created_at} className="text-white/60">
                {new Date(event.created_at).toISOString().slice(0, 16).replace("T", " ")}
              </time>
              <span className="text-white/80">
                {actor ? String(actor) : event.event_type === "APPLICATION_SUBMITTED" ? "applicant" : "not recorded"}
              </span>
              <span className="min-w-0 text-white">
                {event.event_type.replaceAll("_", " ").toLowerCase()}
                {Object.keys(details).length > 0 && (
                  <span className="mt-0.5 block break-all font-mono text-xs text-white/60">{describe(details)}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
