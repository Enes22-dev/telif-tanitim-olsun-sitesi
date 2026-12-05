"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_META,
  type Locale,
} from "@/lib/i18n";

function writeLocaleCookie(locale: Locale) {
  const maxAge = locale === DEFAULT_LOCALE ? 0 : 60 * 60 * 24 * 365;
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${maxAge}; samesite=lax`;
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 6 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-6-3.8-9S9.5 5.7 12 3Z" />
    </svg>
  );
}

/**
 * Header language switch (TR / ENG / AR). Writes the `cl_locale` cookie and
 * refreshes so the server re-renders in the chosen language. URLs never change.
 */
export function LocaleSwitcher({ current }: { current: Locale }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(locale: Locale) {
    setOpen(false);
    if (locale === current) return;
    writeLocaleCookie(locale);
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Dil / Language"
        className="flex items-center gap-1.5 px-1.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-text-soft transition-colors hover:text-text"
      >
        <GlobeIcon />
        <span>{LOCALE_META[current].code}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute start-0 top-full z-50 mt-2 min-w-[9rem] border border-border bg-bg-deep py-1 shadow-lg"
        >
          {LOCALES.map((locale) => (
            <button
              key={locale}
              type="button"
              role="menuitemradio"
              aria-checked={locale === current}
              onClick={() => choose(locale)}
              className={`flex w-full items-center justify-between gap-4 px-3 py-2 text-left text-sm transition-colors hover:bg-white/5 ${
                locale === current ? "text-text" : "text-text-soft"
              }`}
            >
              <span>{LOCALE_META[locale].name}</span>
              <span className="text-[0.65rem] uppercase tracking-[0.16em] text-muted">
                {LOCALE_META[locale].code}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
