import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Yönetim",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="min-h-dvh bg-bg text-text">{children}</div>;
}
