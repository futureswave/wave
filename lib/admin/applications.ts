import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminSession } from "@/lib/admin-auth";
import type { Application } from "@/components/admin/ApplicationRow";
import { CODES_PER_MEMBER, generateCode } from "./codes";
import { chunk, fetchAll, logAdmin } from "./db";

export const STATUSES = ["SUBMITTED", "UNDER_REVIEW", "PENDING", "APPROVED", "REJECTED", "FLAGGED"];

const COLUMNS =
  "id, access_code_id, applicant_wallet, twitter_handle, discord_handle, essay_alignment, essay_reputation, " +
  "essay_value, reference_links, status, committee_score, committee_notes, created_at, updated_at";

type Row = Omit<Application, "access_codes" | "referrer_wallet"> & { access_code_id: string };
type CodeRow = { id: string; code: string; referrer_member_id: string | null };

/**
 * Every application, newest first, with its code and the member who invited it.
 * Joined here rather than in the query: applications and access_codes reference
 * each other, which the API rejects as ambiguous when one embeds the other.
 */
export async function listApplications(sb: SupabaseClient): Promise<Application[]> {
  const rows = await fetchAll<Row>((from, to) =>
    sb.from("applications").select(COLUMNS).order("created_at", { ascending: false }).order("id").range(from, to),
  );

  const codes = new Map<string, CodeRow>();
  for (const ids of chunk([...new Set(rows.map((r) => r.access_code_id))])) {
    const { data, error } = await sb.from("access_codes").select("id, code, referrer_member_id").in("id", ids);
    if (error) throw error;
    for (const c of data as CodeRow[]) codes.set(c.id, c);
  }

  const members = new Map<string, string>();
  const referrers = [...new Set([...codes.values()].flatMap((c) => c.referrer_member_id ?? []))];
  for (const ids of chunk(referrers)) {
    const { data, error } = await sb.from("members").select("id, wallet_address").in("id", ids);
    if (error) throw error;
    for (const m of data as { id: string; wallet_address: string }[]) members.set(m.id, m.wallet_address);
  }

  return rows.map(({ access_code_id, ...row }) => {
    const code = codes.get(access_code_id);
    return {
      ...row,
      access_codes: code ? { code: code.code } : null,
      referrer_wallet: (code?.referrer_member_id && members.get(code.referrer_member_id)) || null,
    };
  });
}

export type Review = { status: string; committee_notes?: string | null; committee_score?: number | null };
export type Decision = { ok: true } | { ok: false; status: number; error: string };

/**
 * Saves a review and applies what the new status means:
 *  - approved:  the applicant becomes an active member with invite codes
 *  - approval withdrawn: the member is deactivated and unused codes stop working
 *
 * The status change claims the row first, so two reviewers cannot decide the
 * same application at once. If a later step fails the status is put back, and
 * every step can be repeated safely.
 */
export async function decideApplication(
  sb: SupabaseClient,
  admin: AdminSession,
  id: string,
  review: Review,
): Promise<Decision> {
  const { data: app, error } = await sb
    .from("applications")
    .select("id, status, access_code_id, applicant_wallet")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!app) return { ok: false, status: 404, error: "Application not found." };

  const { data: claimed, error: claimError } = await sb
    .from("applications")
    .update({ ...review, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", app.status)
    .select("id");
  if (claimError) throw claimError;
  if (!claimed?.length) {
    return { ok: false, status: 409, error: "Someone else just changed this application. Refresh and try again." };
  }
  if (review.status === app.status) return { ok: true };

  try {
    if (review.status === "APPROVED") await admit(sb, app.applicant_wallet, app.access_code_id, id);
    else if (app.status === "APPROVED") await dismiss(sb, app.applicant_wallet);
    if (review.status === "REJECTED") await finalizeCode(sb, app.access_code_id);
  } catch (e) {
    console.error("decision failed, restoring status:", id, e);
    // A half-finished approval must not leave an active member behind.
    if (review.status === "APPROVED") {
      await dismiss(sb, app.applicant_wallet).catch((err) => console.error("undo approval:", id, err));
    }
    await sb.from("applications").update({ status: app.status }).eq("id", id);
    return { ok: false, status: 500, error: "Could not complete the decision, so the status was not changed. Try again." };
  }

  const type = ["APPROVED", "REJECTED"].includes(review.status)
    ? `APPLICATION_${review.status}`
    : "APPLICATION_STATUS_CHANGED";
  await logAdmin(
    sb,
    admin,
    type,
    { from: app.status, to: review.status, wallet: app.applicant_wallet },
    { application_id: id, access_code_id: app.access_code_id },
  );
  return { ok: true };
}

async function finalizeCode(sb: SupabaseClient, codeId: string): Promise<string | null> {
  const { data, error } = await sb
    .from("access_codes")
    .update({ state: "FINALIZED" })
    .eq("id", codeId)
    .select("referrer_member_id")
    .single();
  if (error) throw error;
  return data.referrer_member_id;
}

async function admit(sb: SupabaseClient, wallet: string, codeId: string, applicationId: string) {
  const { data: member, error } = await sb
    .from("members")
    .upsert({ wallet_address: wallet, status: "ACTIVE" }, { onConflict: "wallet_address" })
    .select("id")
    .single();
  if (error) throw error;

  const { data: existing, error: existingError } = await sb
    .from("access_codes")
    .select("id")
    .eq("referrer_member_id", member.id);
  if (existingError) throw existingError;
  if (existing.length) {
    // Approved once before: the codes withdrawn back then work again.
    const { error: restoreError } = await sb
      .from("access_codes")
      .update({ state: "AVAILABLE" })
      .eq("referrer_member_id", member.id)
      .eq("state", "REVOKED");
    if (restoreError) throw restoreError;
  } else {
    const { error: codesError } = await sb.from("access_codes").insert(
      Array.from({ length: CODES_PER_MEMBER }, () => ({
        code: generateCode(),
        referrer_member_id: member.id,
        state: "AVAILABLE",
      })),
    );
    if (codesError) throw codesError;
  }

  const referrerId = await finalizeCode(sb, codeId);
  if (!referrerId) return;
  // The inviter gets a replacement code, once per application.
  const { data: before, error: beforeError } = await sb
    .from("audit_events")
    .select("id")
    .eq("event_type", "APPLICATION_APPROVED")
    .eq("application_id", applicationId)
    .limit(1);
  if (beforeError) throw beforeError;
  if (before.length) return;
  const { error: refillError } = await sb
    .from("access_codes")
    .insert({ code: generateCode(), referrer_member_id: referrerId, state: "AVAILABLE" });
  if (refillError) throw refillError;
}

async function dismiss(sb: SupabaseClient, wallet: string) {
  const { data: member, error } = await sb.from("members").select("id").eq("wallet_address", wallet).maybeSingle();
  if (error) throw error;
  if (!member) return;
  const { error: codesError } = await sb
    .from("access_codes")
    .update({ state: "REVOKED" })
    .eq("referrer_member_id", member.id)
    .eq("state", "AVAILABLE");
  if (codesError) throw codesError;
  const { error: memberError } = await sb.from("members").update({ status: "INACTIVE" }).eq("id", member.id);
  if (memberError) throw memberError;
}

/** Checks untrusted input; returns an error message or the review. */
export function parseReview(body: unknown): string | Review {
  const b = (body ?? {}) as Record<string, unknown>;
  if (typeof b.status !== "string" || !STATUSES.includes(b.status)) return "Invalid status.";
  const review: Review = { status: b.status };
  if ("committee_notes" in b) {
    if (b.committee_notes !== null && typeof b.committee_notes !== "string") return "Invalid notes.";
    review.committee_notes = (b.committee_notes as string | null)?.slice(0, 5000) || null;
  }
  if ("committee_score" in b) {
    const s = b.committee_score;
    if (s !== null && !(Number.isInteger(s) && (s as number) >= 1 && (s as number) <= 10)) {
      return "Score must be a whole number from 1 to 10.";
    }
    review.committee_score = s as number | null;
  }
  return review;
}
