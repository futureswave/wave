"use client";

import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { ApplicationRow, type Application } from "./ApplicationRow";
import { Overview } from "./Overview";
import { adminApi, buttonClass, inputClass } from "./ui";

const TABS = ["ALL", "SUBMITTED", "UNDER_REVIEW", "PENDING", "APPROVED", "REJECTED", "FLAGGED"];
const BULK = [
  ["APPROVED", "Approve"],
  ["REJECTED", "Reject"],
  ["UNDER_REVIEW", "Move to review"],
] as const;
const BATCH = 20;
const PAGE = 50;

const SORTS: Record<string, (a: Application, b: Application) => number> = {
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
  oldest: (a, b) => a.created_at.localeCompare(b.created_at),
  score: (a, b) => (b.committee_score ?? 0) - (a.committee_score ?? 0),
};

export function AdminDashboard({ initial, isOwner }: { initial: Application[]; isOwner: boolean }) {
  const [applications, setApplications] = useState(initial);
  const [version, setVersion] = useState(0);
  const [tab, setTab] = useState("ALL");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [shown, setShown] = useState(PAGE);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, "");
    return applications
      .filter((a) => tab === "ALL" || a.status === tab)
      .filter(
        (a) =>
          !q ||
          [a.applicant_wallet, a.twitter_handle, a.discord_handle, a.access_codes?.code ?? "", a.referrer_wallet ?? ""].some(
            (v) => v.toLowerCase().includes(q),
          ),
      )
      .sort(SORTS[sort]);
  }, [applications, tab, query, sort]);

  // Only what the current filter shows can be acted on, never a hidden leftover selection.
  const chosen = visible.filter((a) => selected.has(a.id));
  const allChosen = visible.length > 0 && chosen.length === visible.length;

  function toggle(id: string) {
    setConfirming(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  async function refresh() {
    const data = await adminApi<{ applications: Application[] }>("/api/admin/applications");
    setApplications(data.applications);
    setVersion((v) => v + 1);
  }

  async function onRefresh() {
    setBusy("Refreshing…");
    setMessage("");
    try {
      await refresh();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function applyBulk(status: string) {
    const ids = chosen.map((a) => a.id);
    setConfirming(null);
    setMessage("");
    let updated = 0;
    const errors: string[] = [];
    try {
      for (let i = 0; i < ids.length; i += BATCH) {
        setBusy(`Saving ${Math.min(i + BATCH, ids.length)} of ${ids.length}…`);
        const r = await adminApi<{ updated: string[]; failed: { error: string }[] }>(
          "/api/admin/applications/bulk",
          "POST",
          { ids: ids.slice(i, i + BATCH), status },
        );
        updated += r.updated.length;
        errors.push(...r.failed.map((f) => f.error));
      }
    } catch (e) {
      errors.push((e as Error).message);
    }
    setSelected(new Set());
    await refresh().catch((e) => errors.push((e as Error).message));
    setBusy("");
    setMessage(
      `${updated} of ${ids.length} updated.` + (errors.length ? ` Problems: ${[...new Set(errors)].join(" ")}` : ""),
    );
  }

  return (
    <>
      <Overview applications={applications} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShown(PAGE);
          }}
          placeholder="Search wallet, X, Discord or code"
          aria-label="Search applications"
          className={`${inputClass} w-full sm:w-80`}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className={inputClass}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="score">Highest score</option>
        </select>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <button type="button" onClick={onRefresh} disabled={!!busy} className={buttonClass}>
            <RefreshCw className="h-4 w-4" aria-hidden /> Refresh
          </button>
          {isOwner && (
            <>
              <a href="/api/admin/applications/export?type=wallets" className={buttonClass}>
                <Download className="h-4 w-4" aria-hidden /> Approved wallets
              </a>
              <a href="/api/admin/applications/export?type=full" className={buttonClass}>
                <Download className="h-4 w-4" aria-hidden /> Full CSV
              </a>
            </>
          )}
        </div>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-white/10 [scrollbar-width:none]">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => {
              setTab(t);
              setShown(PAGE);
              setConfirming(null);
            }}
            className={`-mb-px min-h-10 shrink-0 border-b-2 px-3 text-sm capitalize ${
              tab === t ? "border-violet-500 text-white" : "border-transparent text-white/60 hover:text-white"
            }`}
          >
            {t.replace("_", " ").toLowerCase()}{" "}
            <span className="text-white/50">
              {t === "ALL" ? applications.length : applications.filter((a) => a.status === t).length}
            </span>
          </button>
        ))}
      </div>

      <div className="mb-3 flex min-h-12 flex-wrap items-center gap-2 text-sm text-white/70">
        <label className="flex min-h-10 cursor-pointer items-center gap-3 pl-4 pr-2">
          <input
            type="checkbox"
            checked={allChosen}
            disabled={!visible.length || !!busy}
            onChange={() => {
              setConfirming(null);
              setSelected(allChosen ? new Set() : new Set(visible.map((a) => a.id)));
            }}
          />
          {chosen.length ? `${chosen.length} selected` : `Select all ${visible.length}`}
        </label>
        {chosen.length > 0 &&
          !busy &&
          (confirming ? (
            <>
              <span>
                {BULK.find(([s]) => s === confirming)?.[1]} {chosen.length}{" "}
                {chosen.length === 1 ? "application" : "applications"}?
              </span>
              <button type="button" onClick={() => applyBulk(confirming)} className={buttonClass}>
                Yes, continue
              </button>
              <button type="button" onClick={() => setConfirming(null)} className={buttonClass}>
                Cancel
              </button>
            </>
          ) : (
            BULK.map(([status, label]) => (
              <button key={status} type="button" onClick={() => setConfirming(status)} className={buttonClass}>
                {label}
              </button>
            ))
          ))}
        <span role="status">{busy || message}</span>
      </div>

      {visible.length === 0 ? (
        <p className="rounded border border-white/10 py-16 text-center text-sm text-white/60">
          {applications.length ? "Nothing matches this search." : "No applications yet. Create access codes to open the door."}
        </p>
      ) : (
        <ul className="space-y-2">
          {visible.slice(0, shown).map((app) => (
            <li key={`${app.id}-${version}`} className="flex items-start gap-1">
              <label className="flex min-h-14 cursor-pointer items-center px-4">
                <input
                  type="checkbox"
                  checked={selected.has(app.id)}
                  disabled={!!busy}
                  onChange={() => toggle(app.id)}
                  aria-label={`Select @${app.twitter_handle}`}
                />
              </label>
              <div className="min-w-0 flex-1">
                <ApplicationRow
                  app={app}
                  onUpdate={(id, updates) =>
                    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)))
                  }
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      {visible.length > shown && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className={`${buttonClass} mx-auto mt-4 flex`}>
          Show {Math.min(PAGE, visible.length - shown)} more
        </button>
      )}
    </>
  );
}
