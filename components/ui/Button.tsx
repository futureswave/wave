import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The one button of the site. Every call to action goes through here so the
 * shape, type, hover step and press stay identical everywhere.
 *
 * - primary:   white block, the main action of a screen (one per screen)
 * - secondary: outlined, the alternative next to a primary
 * - link:      quiet text link whose underline draws in on hover
 */
type Variant = "primary" | "secondary" | "link";
type Size = "sm" | "md" | "lg";

interface ButtonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  href?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
  /** @deprecated use `external`. */
  target?: "_blank" | "_self";
  "aria-label"?: string;
}

const BASE =
  "group/btn inline-flex items-center justify-center gap-2 font-mono font-bold uppercase tracking-[0.18em] select-none";

const VARIANTS: Record<Variant, string> = {
  primary:
    "rounded-sm bg-white text-black hover:-translate-y-px hover:shadow-[0_6px_28px_rgba(124,58,237,0.35)] active:translate-y-px active:shadow-none transition-[transform,box-shadow] duration-200",
  secondary:
    "rounded-sm border border-white/25 text-white/85 hover:-translate-y-px hover:border-white/60 hover:text-white hover:bg-white/[0.04] active:translate-y-px transition-[transform,border-color,color,background-color] duration-200",
  link:
    "relative text-white/70 hover:text-white transition-colors duration-200 after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100",
};

const SIZES: Record<Variant, Record<Size, string>> = {
  primary: { sm: "min-h-11 px-5 text-xs", md: "min-h-12 px-7 text-xs", lg: "min-h-14 px-9 text-sm" },
  secondary: { sm: "min-h-11 px-5 text-xs", md: "min-h-12 px-7 text-xs", lg: "min-h-14 px-9 text-sm" },
  link: { sm: "min-h-11 text-xs", md: "min-h-11 text-xs", lg: "min-h-11 text-sm" },
};

const DISABLED = "rounded-sm border border-white/10 text-white/40 cursor-not-allowed";

export function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  onClick,
  className = "",
  disabled,
  type = "button",
  external,
  target,
  "aria-label": ariaLabel,
}: ButtonProps) {
  const classes = `${BASE} ${disabled ? DISABLED : VARIANTS[variant]} ${SIZES[variant][size]} ${className}`;
  const newTab = external || target === "_blank";

  if (href && !disabled) {
    if (newTab || /^https?:/.test(href)) {
      return (
        <a
          href={href}
          className={classes}
          aria-label={ariaLabel}
          {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

/** Arrow that nudges right when its button is hovered. */
export function ButtonArrow() {
  return (
    <span aria-hidden className="transition-transform duration-200 group-hover/btn:translate-x-0.5">
      →
    </span>
  );
}
