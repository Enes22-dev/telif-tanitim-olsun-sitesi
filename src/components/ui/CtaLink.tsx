import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Renders a CTA according to the "clickable URL contract":
 *   - internal  → next/link
 *   - external  → <a> with safe rel + target
 *   - phone     → <a href="tel:...">
 *   - scroll    → <a href="#anchor"> (smooth scroll handled by CSS)
 * A disabled CTA renders nothing — the spec forbids dead controls.
 */

export type CtaLinkProps = {
  label: string;
  type: "INTERNAL" | "EXTERNAL" | "PHONE" | "SCROLL";
  href: string;
  target?: "SELF" | "BLANK";
  enabled?: boolean;
  variant?: "primary" | "ghost" | "underline";
  className?: string;
  children?: ReactNode;
};

const BASE: Record<NonNullable<CtaLinkProps["variant"]>, string> = {
  primary:
    "group inline-flex items-center gap-2.5 border border-accent/60 px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.18em] text-text transition-colors duration-[var(--duration-normal)] ease-[var(--ease-premium)] hover:border-accent hover:bg-accent/10 focus-visible:border-accent",
  ghost:
    "group inline-flex items-center gap-2 border border-border px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.16em] text-text-soft transition-colors hover:border-border-strong hover:text-text",
  underline:
    "group inline-flex items-center gap-1.5 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-text-soft transition-colors hover:text-accent-strong",
};

function Arrow() {
  return (
    <span
      aria-hidden
      className="transition-transform duration-[var(--duration-normal)] ease-[var(--ease-premium)] group-hover:translate-x-1"
    >
      →
    </span>
  );
}

export function CtaLink({
  label,
  type,
  href,
  target = "SELF",
  enabled = true,
  variant = "primary",
  className = "",
  children,
}: CtaLinkProps) {
  if (!enabled || !href) return null;

  const cls = `${BASE[variant]} ${className}`;
  const content = (
    <>
      {children ?? label}
      <Arrow />
    </>
  );

  if (type === "INTERNAL") {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }

  if (type === "PHONE") {
    return (
      <a href={href} className={cls}>
        {content}
      </a>
    );
  }

  if (type === "SCROLL") {
    return (
      <a href={href} className={cls}>
        {content}
      </a>
    );
  }

  // EXTERNAL
  return (
    <a
      href={href}
      className={cls}
      {...(target === "BLANK"
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {content}
    </a>
  );
}
