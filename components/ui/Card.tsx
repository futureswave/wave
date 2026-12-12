import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The one card of the site. Flat surface, hairline border, small radius.
 * A linked card lifts 2px on hover. `accent` draws a 2px identity line on the
 * top edge (faction colours), as a CSS colour value.
 */
export function Card({
  children,
  href,
  accent,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  href?: string;
  accent?: string;
  as?: "div" | "li" | "article";
  className?: string;
}) {
  const base = `relative rounded-sm border border-white/10 bg-[#0d0d0d]/80 p-6 ${className}`;
  const line = accent ? (
    <span
      aria-hidden
      className="absolute inset-x-0 top-0 h-0.5 rounded-t-sm"
      style={{ background: accent }}
    />
  ) : null;

  if (href) {
    return (
      <Tag className="list-none">
        <Link
          href={href}
          className={`${base} block transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/30`}
        >
          {line}
          {children}
        </Link>
      </Tag>
    );
  }

  return (
    <Tag className={base}>
      {line}
      {children}
    </Tag>
  );
}
