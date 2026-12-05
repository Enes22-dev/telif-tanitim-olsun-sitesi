"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CtaLink } from "@/components/ui/CtaLink";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import type { NavItem } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

type PrimaryPhone = { display: string; tel: string } | null;

type HeaderLabels = {
  mainMenu: string;
  mobileMenu: string;
  openMenu: string;
  closeMenu: string;
  homeAria: string;
  callNow: string;
};

type SiteHeaderProps = {
  siteName: string;
  logoUrl?: string | null;
  nav: NavItem[];
  reservation: NavItem;
  primaryPhone: PrimaryPhone;
  locale: Locale;
  labels: HeaderLabels;
};

function Wordmark({
  onClick,
  logoUrl,
  siteName,
  homeAria,
}: {
  onClick?: () => void;
  logoUrl?: string | null;
  siteName: string;
  homeAria: string;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex items-center leading-none text-text"
      aria-label={`${siteName} ${homeAria}`}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={siteName} className="h-7 w-auto sm:h-8" />
      ) : (
        <span className="font-display text-lg tracking-[0.32em] sm:text-xl">
          TELIF_TANITIM<span className="text-accent"> </span>LOUNGE
        </span>
      )}
    </Link>
  );
}

export function SiteHeader({
  siteName,
  logoUrl,
  nav,
  reservation,
  primaryPhone,
  locale,
  labels,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 24);
      // hide when scrolling down past the hero-ish area, show near the top
      if (y > 120 && y > lastY) setHidden(true);
      else if (y < lastY || y < 120) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;

    const toggle = toggleRef.current;
    const drawer = drawerRef.current;
    const focusables = () =>
      Array.from(
        drawer?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ) ?? [],
      );
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      toggle?.focus();
    };
  }, [menuOpen, closeMenu]);

  return (
    <header
      data-hidden={hidden && !menuOpen}
      className="fixed inset-x-0 top-0 z-50 transition-transform duration-[var(--duration-normal)] ease-[var(--ease-premium)] data-[hidden=true]:-translate-y-full"
    >
      <div
        className={`transition-colors duration-[var(--duration-normal)] ${
          atTop && !menuOpen
            ? "bg-transparent"
            : "bg-bg-deep/85 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[var(--header-h)] w-full max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <LocaleSwitcher current={locale} />
            <Wordmark
              onClick={closeMenu}
              logoUrl={logoUrl}
              siteName={siteName}
              homeAria={labels.homeAria}
            />
          </div>

          {/* Desktop nav */}
          <nav
            aria-label={labels.mainMenu}
            className="hidden items-center gap-9 lg:flex"
          >
            {nav.map((item) => {
              const active =
                item.type === "INTERNAL" && item.href === pathname;
              return item.type === "INTERNAL" ? (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-[0.74rem] font-medium uppercase tracking-[0.18em] transition-colors hover:text-text ${
                    active ? "text-text" : "text-text-soft"
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-[0.74rem] font-medium uppercase tracking-[0.18em] text-text-soft transition-colors hover:text-text"
                >
                  {item.label}
                </a>
              );
            })}
            <CtaLink
              label={reservation.label}
              type={reservation.type}
              href={reservation.href}
              variant="primary"
              className="!py-2.5 !text-[0.72rem]"
            />
          </nav>

          {/* Mobile toggle */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="flex h-11 w-11 items-center justify-center lg:hidden"
          >
            <span className="sr-only">
              {menuOpen ? labels.closeMenu : labels.openMenu}
            </span>
            <span aria-hidden className="relative block h-3.5 w-6">
              <span
                className={`absolute left-0 block h-px w-full bg-text transition-all duration-[var(--duration-normal)] ${
                  menuOpen ? "top-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 block h-px w-full bg-text transition-opacity ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 block h-px w-full bg-text transition-all duration-[var(--duration-normal)] ${
                  menuOpen ? "top-1/2 -rotate-45" : "top-full"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label={labels.closeMenu}
            onClick={closeMenu}
            className="fixed inset-0 z-40 bg-bg-deep/60 lg:hidden"
          />
          <div
            ref={drawerRef}
            id="mobile-nav"
            className="fixed inset-x-0 top-[var(--header-h)] z-40 max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-border bg-bg-deep px-5 pb-10 pt-6 lg:hidden"
          >
            <nav aria-label={labels.mobileMenu} className="flex flex-col">
              {nav.map((item) =>
                item.type === "INTERNAL" ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMenu}
                    className="border-b border-border py-4 font-display text-2xl text-text"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    className="border-b border-border py-4 font-display text-2xl text-text"
                  >
                    {item.label}
                  </a>
                ),
              )}
            </nav>

            <div className="mt-8 flex flex-col gap-3">
              <CtaLink
                label={reservation.label}
                type={reservation.type}
                href={reservation.href}
                variant="primary"
                className="justify-center"
              />
              {primaryPhone && (
                <CtaLink
                  label={`${labels.callNow} · ${primaryPhone.display}`}
                  type="PHONE"
                  href={primaryPhone.tel}
                  variant="ghost"
                  className="justify-center"
                />
              )}
            </div>
          </div>
        </>
      )}
      <span className="sr-only">{siteName}</span>
    </header>
  );
}
