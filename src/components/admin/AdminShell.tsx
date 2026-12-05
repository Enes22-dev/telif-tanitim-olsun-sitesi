"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/admin/(dashboard)/actions";
import type { Role } from "@/generated/prisma/enums";

const NAV: { href: string; label: string; minRole?: Role }[] = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/anasayfa", label: "Ana Sayfa" },
  { href: "/admin/hakkimizda", label: "Hakkımızda" },
  { href: "/admin/arkaplanlar", label: "Arkaplanlar" },
  { href: "/admin/medya", label: "Medya" },
  { href: "/admin/rezervasyon", label: "Rezervasyon" },
  { href: "/admin/yasal", label: "Yasal Metinler" },
  { href: "/admin/ayarlar", label: "Ayarlar", minRole: "ADMIN" },
];

const ROLE_RANK: Record<Role, number> = {
  EDITOR: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
};

export function AdminShell({
  children,
  user,
}: {
  children: ReactNode;
  user: { name: string; email: string; role: Role };
}) {
  const pathname = usePathname();
  const items = NAV.filter(
    (n) => !n.minRole || ROLE_RANK[user.role] >= ROLE_RANK[n.minRole],
  );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col md:flex-row">
      <aside className="border-b border-border md:w-60 md:border-b-0 md:border-r">
        <div className="px-5 py-6">
          <p className="font-display text-sm tracking-[0.3em]">TELIF_TANITIM</p>
          <p className="mt-1 text-[0.7rem] uppercase tracking-[0.16em] text-muted">
            Yönetim
          </p>
        </div>
        <nav className="flex flex-wrap gap-1 px-3 pb-4 md:flex-col">
          {items.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-2 py-2 text-sm transition-colors ${
                  active
                    ? "text-accent-strong"
                    : "text-text-soft hover:text-text"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-border px-5 py-4 text-xs text-muted">
          <p className="truncate text-text-soft">{user.name}</p>
          <p className="truncate">{user.email}</p>
          <p className="mt-1 uppercase tracking-[0.14em]">{user.role}</p>
          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="text-[0.72rem] uppercase tracking-[0.16em] text-text-soft underline-offset-4 hover:text-text hover:underline"
            >
              Çıkış Yap
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 px-5 py-8 sm:px-8">{children}</main>
    </div>
  );
}
