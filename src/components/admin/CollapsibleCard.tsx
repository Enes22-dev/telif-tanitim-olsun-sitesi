"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

/**
 * Admin panel card with a header and a Göster/Gizle toggle. Cards start
 * collapsed and the state is remembered per card (localStorage), so the panel
 * loads tidy. Content still renders (just hidden) so form state and actions
 * keep working.
 */
export function CollapsibleCard({
  title,
  description,
  storageKey,
  defaultOpen = false,
  children,
}: {
  title: string;
  description?: string;
  storageKey: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const key = `cl-admin-card:${storageKey}`;
  const [open, setOpen] = useState(defaultOpen);
  const regionId = useId();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved != null) setOpen(saved === "1");
    } catch {
      /* storage blocked — keep the default */
    }
  }, [key]);

  function toggle() {
    setOpen((v) => {
      const next = !v;
      try {
        localStorage.setItem(key, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  return (
    <section className="border border-border">
      <div className="flex items-start justify-between gap-3 p-5 sm:px-6">
        <div>
          <h2 className="text-lg">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-text-soft">{description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={regionId}
          className="shrink-0 border border-border px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.14em] text-text-soft transition-colors hover:border-border-strong hover:text-text"
        >
          {open ? "Gizle" : "Göster"}
        </button>
      </div>
      <div id={regionId} hidden={!open} className="px-5 pb-6 sm:px-6">
        {children}
      </div>
    </section>
  );
}
