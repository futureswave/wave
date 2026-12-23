"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { adminApi, buttonClass, inputClass, panelClass, primaryClass } from "./ui";

type Code = {
  id: string; code: string; state: string; created_at: string;
  referrer_member_id: string | null; label?: string | null; created_by?: string | null;
};

const STATES: Record<string, string> = {
  AVAILABLE: "Available",
  LOCKED: "In review",
  FINALIZED: "Used",
  REVOKED: "Revoked",
};
const PAGE = 100;
const sourceOf = (c: Code) => (c.referrer_member_id ? "Member invite" : c.label || "No label");

export function CodesManager() {
  const [codes, setCodes] = useState<Code[] | null>(null);
  const [labels, setLabels] = useState(true);
  const [count, setCount] = useState("10");
  const [label, setLabel] = useState("");
  const [fresh, setFresh] = useState<string[]>([]);
  const [state, setState] = useState("ALL");
  const [source, setSource] = useState("ALL");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await adminApi<{ codes: Code[]; labels: boolean }>("/api/admin/codes");
      setCodes(data.codes);
      setLabels(data.labels);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setMessage("");
    try {
      const done = await action();
      await load();
      setMessage(done);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const data = await adminApi<{ codes: string[] }>("/api/admin/codes", "POST", { count: Number(count), label });
      setFresh(data.codes);
      return `${data.codes.length} codes created.`;
    });
  };
  const change = (id: string, action: "revoke" | "restore") =>
    run(async () => {
      const { count: n } = await adminApi<{ count: number }>("/api/admin/codes", "PATCH", { ids: [id], action });
      if (!n) return "This code was used in the meantime, so it was not changed.";
      return action === "revoke" ? "Code revoked." : "Code works again.";
    });

  async function copy(list: string[]) {
    try {
      await navigator.clipboard.writeText(list.join("\n"));
      setMessage(`${list.length} ${list.length === 1 ? "code" : "codes"} copied.`);
    } catch {
      setMessage("The browser blocked copying. Select the codes and copy them by hand.");
    }
  }

  const sources = useMemo(() => [...new Set((codes ?? []).map(sourceOf))].sort(), [codes]);
  const inSource = (codes ?? []).filter((c) => source === "ALL" || sourceOf(c) === source);
  const visible = inSource.filter(
    (c) => (state === "ALL" || c.state === state) && c.code.includes(query.trim().toUpperCase()),
  );

  return (
    <div className="space-y-6">
      {!labels && (
        <p className="rounded border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100">
          Codes work, but labels are not saved until the database update in supabase/migrations/0003_admin.sql is run.
        </p>
      )}

      <form onSubmit={create} className={`${panelClass} flex flex-wrap items-end gap-3`}>
        <label className="text-xs text-white/70">
          <span className="mb-1 block">How many</span>
          <input type="number" min={1} max={200} required value={count} onChange={(e) => setCount(e.target.value)} className={`${inputClass} w-24`} />
        </label>
        <label className="min-w-48 flex-1 text-xs text-white/70">
          <span className="mb-1 block">Where they will be shared</span>
          <input value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder="Discord event, X giveaway…" className={`${inputClass} w-full`} />
        </label>
        <button type="submit" disabled={busy} className={primaryClass}>
          Create codes
        </button>
      </form>

      <p role="status" className="min-h-5 text-sm text-white/80">{busy ? "Working…" : message}</p>

      {fresh.length > 0 && (
        <div className={panelClass}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">New codes</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => copy(fresh)} className={buttonClass}>
                <Copy className="h-4 w-4" aria-hidden /> Copy all
              </button>
              <button type="button" onClick={() => setFresh([])} className={buttonClass}>
                Hide
              </button>
            </div>
          </div>
          <pre className="max-h-60 overflow-auto font-mono text-sm leading-6 text-white/90">{fresh.join("\n")}</pre>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input type="search" aria-label="Search codes" placeholder="Search code" value={query} onChange={(e) => setQuery(e.target.value)} className={inputClass} />
        <select aria-label="State" value={state} onChange={(e) => setState(e.target.value)} className={inputClass}>
          <option value="ALL">All states ({inSource.length})</option>
          {Object.entries(STATES).map(([id, name]) => (
            <option key={id} value={id}>
              {name} ({inSource.filter((c) => c.state === id).length})
            </option>
          ))}
        </select>
        <select aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)} className={inputClass}>
          <option value="ALL">All sources</option>
          {sources.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {codes === null ? (
        <p className="text-sm text-white/60">{message ? "" : "Loading codes…"}</p>
      ) : visible.length === 0 ? (
        <p className="rounded border border-white/10 py-12 text-center text-sm text-white/60">
          {codes.length ? "No code matches these filters." : "No codes yet. Create the first batch above."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded border border-white/10">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead className="bg-white/[0.04] text-xs text-white/60">
              <tr>
                {["Code", "State", "Source", "Created", ""].map((h) => (
                  <th key={h} className="px-4 py-2 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-white/80">
              {visible.slice(0, shown).map((c) => (
                <tr key={c.id}>
                  <td className="whitespace-nowrap px-4 py-2 font-mono">{c.code}</td>
                  <td className="px-4 py-2">{STATES[c.state] ?? c.state}</td>
                  <td className="px-4 py-2">{sourceOf(c)}</td>
                  <td className="px-4 py-2 text-white/60">
                    {new Date(c.created_at).toLocaleDateString()}
                    {c.created_by && ` · ${c.created_by}`}
                  </td>
                  <td className="px-4 py-1 text-right">
                    {c.state === "AVAILABLE" && (
                      <>
                        <button type="button" onClick={() => copy([c.code])} className="min-h-9 px-2 text-white/70 hover:text-white">Copy</button>
                        <button type="button" disabled={busy} onClick={() => change(c.id, "revoke")} className="min-h-9 px-2 text-red-300 hover:text-red-200">Revoke</button>
                      </>
                    )}
                    {c.state === "REVOKED" && (
                      <button type="button" disabled={busy} onClick={() => change(c.id, "restore")} className="min-h-9 px-2 text-white/70 hover:text-white">Restore</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {visible.length > shown && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className={buttonClass}>Show more</button>
      )}
    </div>
  );
}
