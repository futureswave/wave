import Link from "next/link";
import type { ReactNode } from "react";
import type { AdminSession } from "@/lib/admin-auth";
import { AdminSignOut } from "@/components/admin/AdminSignOut";

const NAV = [
  { href: "/admin", label: "Applications" },
  { href: "/admin/codes", label: "Codes" },
  { href: "/admin/verse", label: "Verse" },
  { href: "/admin/activity", label: "Activity" },
  { href: "/admin/settings", label: "Mint settings", owner: true },
  { href: "/admin/team", label: "Team", owner: true },
  { href: "/admin/lab", label: "Lab" },
];

/** Frame of every admin page: one navigation, who is signed in, sign out. */
export function AdminShell({
  admin,
  active,
  title,
  lead,
  children,
}: {
  admin: AdminSession;
  active: string;
  title?: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#080808]">
      <header className="border-b border-white/10 bg-[#0a0a0a]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 pt-3 sm:px-6">
          <Link href="/admin" className="font-mono text-sm font-bold tracking-[0.2em] text-white">
            VANTH <span className="font-normal tracking-normal text-white/50">admin</span>
          </Link>
          <div className="flex items-center gap-4 font-mono text-xs text-white/60">
            <span>
              {admin.name} · {admin.role.toLowerCase()}
            </span>
            <AdminSignOut />
          </div>
          <nav aria-label="Admin" className="-mb-px mt-2 flex w-full gap-1 overflow-x-auto [scrollbar-width:none]">
            {NAV.filter((item) => !item.owner || admin.role === "OWNER").map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active === item.href ? "page" : undefined}
                className={`flex min-h-11 shrink-0 items-center border-b-2 px-3 text-sm ${
                  active === item.href
                    ? "border-violet-500 text-white"
                    : "border-transparent text-white/60 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
        {lead && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-white/60">{lead}</p>}
        <div className={title ? "mt-8" : ""}>{children}</div>
      </div>
    </div>
  );
}
