import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { getVerseSession } from "@/lib/verse/session";

// Invite codes of the signed-in wallet. The session cookie is only issued after
// the wallet signed a challenge, so this proves ownership.
export async function GET() {
  const session = await getVerseSession();
  if (!session) return NextResponse.json({ error: "Sign in with your wallet first." }, { status: 401 });

  const sb = createServiceClient();
  const { data: member, error } = await sb
    .from("members")
    .select("id")
    .eq("wallet_address", session.wallet)
    .eq("status", "ACTIVE")
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Database error." }, { status: 500 });
  if (!member) return NextResponse.json({ wallet: session.wallet, codes: [] });

  const { data: codes, error: codesError } = await sb
    .from("access_codes")
    .select("code, state")
    .eq("referrer_member_id", member.id)
    .neq("state", "REVOKED")
    .order("created_at");
  if (codesError) return NextResponse.json({ error: "Database error." }, { status: 500 });
  return NextResponse.json({ wallet: session.wallet, codes }, { headers: { "Cache-Control": "no-store" } });
}
