import "server-only";
import { createServiceClient } from "@/lib/supabase";
import { MINT_DATE, SITE_CONFIG, SOCIAL_LINKS } from "@/lib/config/links";
import { isMissingSchema } from "@/lib/admin/db";

/** Mint facts the owner edits in /admin/settings. null = not announced. */
export type MintSettings = {
  mintDate: string | null;
  supply: string | null;
  mintVenue: string | null;
  mintUrl: string | null;
};

const DEFAULTS: MintSettings = {
  mintDate: MINT_DATE,
  supply: SITE_CONFIG.supply,
  mintVenue: SITE_CONFIG.mintVenue,
  mintUrl: SOCIAL_LINKS.mintVenue.url,
};

/**
 * Falls back to lib/config/links.ts when there is no database or no saved row.
 * A real database error is thrown outside the build: the page then keeps its
 * last good version instead of briefly telling visitors the mint is unannounced.
 */
export async function getMintSettings(): Promise<MintSettings> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return DEFAULTS;
  const { data, error } = await createServiceClient()
    .from("site_settings")
    .select("value")
    .eq("key", "mint")
    .maybeSingle();
  if (error) {
    if (isMissingSchema(error) || process.env.NEXT_PHASE === "phase-production-build") return DEFAULTS;
    throw new Error(`site_settings: ${error.message}`);
  }
  return data ? { ...DEFAULTS, ...(data.value as Partial<MintSettings>) } : DEFAULTS;
}
