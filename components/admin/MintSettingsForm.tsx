"use client";

import { useEffect, useState } from "react";
import type { MintSettings } from "@/lib/site-settings";
import { adminApi, inputClass, panelClass, primaryClass } from "./ui";

/** ISO time to the value of a datetime-local input, in the browser's time zone. */
function toLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function MintSettingsForm({ initial }: { initial: MintSettings }) {
  const [date, setDate] = useState("");
  const [zone, setZone] = useState("");
  const [supply, setSupply] = useState(initial.supply ?? "");
  const [venue, setVenue] = useState(initial.mintVenue ?? "");
  const [url, setUrl] = useState(initial.mintUrl ?? "");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "busy" | "done" | "error"; text: string }>({ kind: "idle", text: "" });

  // The server does not know the visitor's time zone, so the date is filled in here.
  useEffect(() => {
    setDate(toLocal(initial.mintDate));
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, [initial.mintDate]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "busy", text: "Saving…" });
    try {
      await adminApi("/api/admin/settings", "PUT", {
        mintDate: date ? new Date(date).toISOString() : null,
        supply,
        mintVenue: venue,
        mintUrl: url,
        password,
      });
      setPassword("");
      setState({ kind: "done", text: "Saved. The site shows it now." });
    } catch (err) {
      setState({ kind: "error", text: (err as Error).message });
    }
  }

  const field = "block text-sm text-white/80";
  const hint = "mt-1 block text-xs text-white/60";
  return (
    <form onSubmit={save} className={`${panelClass} relative max-w-xl space-y-5`}>
      <label className={field}>
        Mint opens
        <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} mt-1 w-full [color-scheme:dark]`} />
        <span className={hint}>In your time zone{zone && ` (${zone})`}. Starts the homepage countdown. Empty means not announced.</span>
      </label>
      <label className={field}>
        Supply
        <input value={supply} maxLength={40} onChange={(e) => setSupply(e.target.value)} placeholder="Not announced" className={`${inputClass} mt-1 w-full`} />
      </label>
      <label className={field}>
        Mint venue
        <input value={venue} maxLength={60} onChange={(e) => setVenue(e.target.value)} placeholder="Not announced" className={`${inputClass} mt-1 w-full`} />
      </label>
      <label className={field}>
        Mint link
        <input type="url" name="mint-link" autoComplete="off" value={url} maxLength={300} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className={`${inputClass} mt-1 w-full`} />
        <span className={hint}>Shown on Official Links as soon as it is saved. The homepage “Mint now” button uses it once the countdown ends.</span>
      </label>
      {/* Password managers put the saved username in the field before the password; without this one it lands in the mint link. */}
      <input type="text" name="username" autoComplete="username" tabIndex={-1} aria-hidden className="sr-only" />
      <label className={`${field} border-t border-white/10 pt-5`}>
        Your password
        <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} mt-1 w-full`} />
        <span className={hint}>Asked every time, because visitors send funds through this link.</span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state.kind === "busy"} className={primaryClass}>Save and publish</button>
        <p role="status" className={`text-sm ${state.kind === "error" ? "text-red-300" : "text-white/80"}`}>{state.text}</p>
      </div>
    </form>
  );
}
