"use server";

import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import { adminAction } from "@/lib/admin/action";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { legalPageSchema } from "@/lib/admin/schemas";
import { LEGAL_TITLES } from "@/lib/legal";

export const updateLegalPage = adminAction({
  role: "EDITOR",
  schema: legalPageSchema,
  action: "legal.updated",
  resource: "LegalPage",
  handler: async (data) => {
    const bodyHtml = sanitizeRichText(data.bodyHtml);
    const effectiveDate =
      data.effectiveDate && data.effectiveDate !== ""
        ? new Date(`${data.effectiveDate}T00:00:00Z`)
        : null;
    const publishedAt = data.status === "PUBLISHED" ? new Date() : null;

    const row = await prisma.legalPage.upsert({
      where: { slug: data.slug },
      create: {
        slug: data.slug,
        title: data.title || LEGAL_TITLES[data.slug],
        subtitle: data.subtitle,
        bodyHtml,
        status: data.status,
        effectiveDate,
        publishedAt,
        i18n: data.i18n,
      },
      update: {
        title: data.title || LEGAL_TITLES[data.slug],
        subtitle: data.subtitle,
        bodyHtml,
        status: data.status,
        effectiveDate,
        publishedAt,
        i18n: data.i18n,
      },
    });

    revalidatePublic("legal");
    return {
      message:
        data.status === "PUBLISHED" ? "Yayınlandı." : "Taslak kaydedildi.",
      resourceId: row.id,
      meta: { slug: data.slug, status: data.status },
    };
  },
});
