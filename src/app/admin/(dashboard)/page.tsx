import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboard() {
  const user = await requireUser();

  const [draftSections, draftLegal, mediaCount, recentAudit] = await Promise.all(
    [
      prisma.homepageSection.count({ where: { status: "DRAFT" } }),
      prisma.legalPage.count({ where: { status: "DRAFT" } }),
      prisma.mediaAsset.count(),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ],
  );

  const stats = [
    { label: "Taslak ana sayfa bölümü", value: draftSections },
    { label: "Taslak yasal metin", value: draftLegal },
    { label: "Medya dosyası", value: mediaCount },
  ];

  return (
    <div>
      <p className="eyebrow mb-2">Panel</p>
      <h1 className="text-3xl">Merhaba, {user.name.split(" ")[0]}</h1>
      <p className="mt-2 text-sm text-text-soft">
        Sonraki geliştirme adımında her bölüm için düzenleme ekranları burada
        aktif olacak.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="border border-border p-5">
            <p className="font-display text-3xl">{s.value}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="eyebrow mb-4 text-muted">Son işlemler</h2>
        {recentAudit.length === 0 ? (
          <p className="text-sm text-text-soft">Henüz kayıt yok.</p>
        ) : (
          <ul className="divide-y divide-border border border-border">
            {recentAudit.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <span className="text-text-soft">
                  <span className="text-text">{entry.action}</span>
                  {entry.actorEmail ? ` · ${entry.actorEmail}` : ""}
                  {entry.result === "FAILURE" ? " · başarısız" : ""}
                </span>
                <time className="text-xs text-muted">
                  {entry.createdAt.toLocaleString("tr-TR")}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="eyebrow mb-4 text-muted">Genel bakış</h2>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href="/"
            target="_blank"
            className="border border-border px-4 py-2 text-text-soft transition-colors hover:text-text"
          >
            Siteyi görüntüle ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
