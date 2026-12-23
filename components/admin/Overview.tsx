"use client";

import { useMemo } from "react";
import type { Application } from "./ApplicationRow";
import { panelClass } from "./ui";

const DAYS = 14;
const DAY_MS = 86_400_000;
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });

/** Headline numbers, applications per day, and who brings approved members in. Days are UTC. */
export function Overview({ applications }: { applications: Application[] }) {
  const { tiles, days, max, referrers } = useMemo(() => {
    const count = (...s: string[]) => applications.filter((a) => s.includes(a.status)).length;
    const approved = count("APPROVED");
    const decided = approved + count("REJECTED");

    const perDay = new Map<string, number>();
    for (const a of applications) {
      const day = new Date(a.created_at).toISOString().slice(0, 10);
      perDay.set(day, (perDay.get(day) ?? 0) + 1);
    }
    const days = Array.from({ length: DAYS }, (_, i) => {
      const day = new Date(Date.now() - (DAYS - 1 - i) * DAY_MS).toISOString().slice(0, 10);
      return { day, n: perDay.get(day) ?? 0 };
    });

    const byReferrer = new Map<string, { invited: number; approved: number }>();
    for (const a of applications) {
      if (!a.referrer_wallet) continue;
      const r = byReferrer.get(a.referrer_wallet) ?? { invited: 0, approved: 0 };
      r.invited++;
      if (a.status === "APPROVED") r.approved++;
      byReferrer.set(a.referrer_wallet, r);
    }
    return {
      tiles: [
        ["Total", String(applications.length)],
        ["Awaiting a decision", String(count("SUBMITTED", "UNDER_REVIEW", "PENDING", "FLAGGED"))],
        ["Approved", String(approved)],
        ["Approval rate", decided ? `${Math.round((approved / decided) * 100)}%` : "—"],
      ],
      days,
      max: Math.max(1, ...days.map((d) => d.n)),
      referrers: [...byReferrer].sort(([, a], [, b]) => b.approved - a.approved || b.invited - a.invited).slice(0, 5),
    };
  }, [applications]);

  return (
    <div className="mb-8 grid gap-3 lg:grid-cols-[1fr_1.4fr_1.2fr]">
      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(([label, value]) => (
          <div key={label} className={panelClass}>
            <dt className="text-xs text-white/60">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <figure className={panelClass}>
        <figcaption className="mb-4 flex justify-between text-xs text-white/60">
          <span>Applications per day, last {DAYS} days</span>
          <span>peak {Math.max(...days.map((d) => d.n))}</span>
        </figcaption>
        <ul className="flex h-28 items-end gap-0.5 border-b border-white/20">
          {days.map((d, i) => (
            <li
              key={d.day}
              tabIndex={0}
              aria-label={`${shortDate(d.day)}: ${d.n}`}
              className="group relative flex h-full flex-1 items-end justify-center"
            >
              <span
                className="w-full max-w-6 rounded-t bg-[#8b5cf6] group-hover:bg-[#a78bfa]"
                style={{ height: `${(d.n / max) * 100}%` }}
              />
              <span
                role="presentation"
                className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded border border-white/20 bg-black px-2 py-1 text-xs text-white group-hover:block group-focus:block ${
                  i > DAYS / 2 ? "right-0" : "left-0"
                }`}
              >
                <strong>{d.n}</strong> <span className="text-white/70">{shortDate(d.day)}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between text-xs text-white/50" aria-hidden>
          <span>{shortDate(days[0].day)}</span>
          <span>{shortDate(days[DAYS - 1].day)}</span>
        </div>
      </figure>

      <div className={panelClass}>
        <h2 className="mb-3 text-xs text-white/60">Top inviters</h2>
        {referrers.length ? (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-white/50">
              <tr>
                <th className="pb-1 font-normal">Member</th>
                <th className="pb-1 text-right font-normal">Invited</th>
                <th className="pb-1 text-right font-normal">Approved</th>
              </tr>
            </thead>
            <tbody className="tabular-nums text-white/85">
              {referrers.map(([wallet, r]) => (
                <tr key={wallet}>
                  <td className="py-0.5 font-mono text-xs" title={wallet}>
                    {wallet.slice(0, 6)}…{wallet.slice(-4)}
                  </td>
                  <td className="py-0.5 text-right">{r.invited}</td>
                  <td className="py-0.5 text-right">{r.approved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-white/60">No application has come from a member&apos;s code yet.</p>
        )}
      </div>
    </div>
  );
}
