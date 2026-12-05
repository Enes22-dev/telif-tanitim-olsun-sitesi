"use server";

import { prisma } from "@/lib/prisma";
import { adminAction } from "@/lib/admin/action";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { siteIdentitySchema } from "@/lib/admin/schemas";

export const updateSiteIdentity = adminAction({
  role: "ADMIN",
  schema: siteIdentitySchema,
  action: "settings.identity.updated",
  resource: "SiteSettings",
  handler: async (data) => {
    const { instagramUrl, ...settings } = data;

    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...settings },
      update: settings,
    });

    // One Instagram social link, mirrored from the single field.
    const existing = await prisma.socialLink.findFirst({
      where: { platform: "instagram" },
    });
    if (instagramUrl) {
      if (existing) {
        await prisma.socialLink.update({
          where: { id: existing.id },
          data: { url: instagramUrl, isActive: true },
        });
      } else {
        await prisma.socialLink.create({
          data: {
            settingsId: "default",
            platform: "instagram",
            url: instagramUrl,
            isActive: true,
            order: 0,
          },
        });
      }
    } else if (existing) {
      await prisma.socialLink.delete({ where: { id: existing.id } });
    }

    revalidatePublic("all");
    return { message: "Site bilgileri güncellendi." };
  },
});
