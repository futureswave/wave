import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminSession } from "@/lib/admin-auth";

type DbError = { code?: string; message?: string } | null | undefined;

/** True when migration 0003 has not been applied: unknown table or column. */
export function isMissingSchema(error: DbError): boolean {
  return ["42P01", "42703", "PGRST205", "PGRST204"].includes(error?.code ?? "");
}

export const MIGRATION_MESSAGE =
  "This needs the database update in supabase/migrations/0003_admin.sql. Run it in the Supabase SQL editor.";

const PAGE = 1000;

/** Reads every row of a query. The API returns at most 1000 per request. */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: unknown; error: DbError }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw error;
    const batch = (data ?? []) as T[];
    rows.push(...batch);
    if (batch.length < PAGE) return rows;
  }
}

/** Splits ids so that an `in (...)` filter never outgrows the request URL. */
export function chunk<T>(items: T[], size = 100): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
}

/** Records who did what. The action itself already happened, so a failure is logged, not thrown. */
export async function logAdmin(
  sb: SupabaseClient,
  admin: AdminSession,
  eventType: string,
  metadata: Record<string, unknown> = {},
  refs: { application_id?: string; access_code_id?: string } = {},
) {
  const { error } = await sb
    .from("audit_events")
    .insert({ event_type: eventType, metadata: { ...metadata, actor: admin.name }, ...refs });
  if (error) console.error("audit insert:", eventType, error);
}
