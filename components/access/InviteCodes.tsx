"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WALLETS, getWallet, signInWithWallet, type WalletId } from "@/lib/verse/wallet-client";

type Code = { code: string; state: string };
const STATE: Record<string, string> = { AVAILABLE: "Available", LOCKED: "In use", FINALIZED: "Used" };

/** A member's invite codes. Anyone can look a wallet up, so the codes need its signature first. */
export function InviteCodes({ wallet }: { wallet: string }) {
  const [codes, setCodes] = useState<Code[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function load() {
    const res = await fetch("/api/access/my-codes", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (data.wallet !== wallet) {
      throw new Error("You signed with a different wallet. Switch to the approved one and try again.");
    }
    setCodes(data.codes);
  }

  async function unlock(id: WalletId) {
    setBusy(true);
    setError("");
    try {
      if (!getWallet(id)) throw new Error("This wallet was not found. On a phone, open this page in your wallet's browser.");
      await signInWithWallet(id);
      await load();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "The signature was cancelled.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setError("The browser blocked copying. Select the code and copy it by hand.");
    }
  }

  return (
    <div className="mt-2 rounded-sm border border-white/10 bg-white/[0.02] p-4">
      <h3 className="font-semibold text-white">Your invite codes</h3>
      {codes === null ? (
        <>
          <p className="mb-4 mt-1 text-sm text-white/70">
            Sign a message with this wallet to see them. It is free and not a transaction.
          </p>
          <div className="flex flex-wrap gap-2">
            {WALLETS.map((w) => (
              <Button key={w.id} variant="secondary" size="sm" disabled={busy} onClick={() => unlock(w.id)}>
                {w.name}
              </Button>
            ))}
          </div>
        </>
      ) : codes.length === 0 ? (
        <p className="mt-1 text-sm text-white/70">You have no invite codes right now.</p>
      ) : (
        <ul className="mt-2 divide-y divide-white/10">
          {codes.map(({ code, state }) => (
            <li key={code} className="flex min-h-11 items-center justify-between gap-3">
              <span className={`font-mono text-sm ${state === "AVAILABLE" ? "text-white" : "text-white/55 line-through"}`}>{code}</span>
              <span className="flex items-center gap-2 text-xs text-white/70">
                {STATE[state] ?? state}
                {state === "AVAILABLE" && (
                  <button type="button" onClick={() => copy(code)} aria-label={`Copy ${code}`} className="flex h-11 w-11 items-center justify-center hover:text-white">
                    {copied === code ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </div>
  );
}
