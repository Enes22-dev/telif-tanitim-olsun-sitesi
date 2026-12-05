"use server";

import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import { adminAction } from "@/lib/admin/action";
import { revalidatePublic } from "@/lib/admin/revalidate";
import {
  aboutPageSchema,
  aboutSectionCreateSchema,
  aboutSectionUpdateSchema,
  deleteByIdSchema,
  reorderSchema,
} from "@/lib/admin/schemas";

export const updateAboutPage = adminAction({
  role: "EDITOR",
  schema: aboutPageSchema,
  action: "about.page.updated",
  resource: "AboutPage",
  handler: async (data) => {
    await prisma.aboutPage.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        title: data.title,
        subtitle: data.subtitle,
        introHtml: sanitizeRichText(data.introHtml),
        i18n: data.i18n,
      },
      update: {
        title: data.title,
        subtitle: data.subtitle,
        introHtml: sanitizeRichText(data.introHtml),
        i18n: data.i18n,
      },
    });
    revalidatePublic("about");
    return { message: "Hakkımızda güncellendi." };
  },
});

export const createAboutSection = adminAction({
  role: "EDITOR",
  schema: aboutSectionCreateSchema,
  action: "about.section.created",
  resource: "AboutSection",
  handler: async (data) => {
    await prisma.aboutPage.upsert({
      where: { id: "default" },
      create: { id: "default" },
      update: {},
    });
    const count = await prisma.aboutSection.count();
    const row = await prisma.aboutSection.create({
      data: {
        pageId: "default",
        title: data.title,
        bodyHtml: sanitizeRichText(data.bodyHtml),
        imageId: data.imageId,
        mobileImageId: data.mobileImageId,
        alignment: data.alignment,
        isActive: data.isActive,
        i18n: data.i18n,
        order: count,
      },
    });
    revalidatePublic("about");
    return { message: "Bölüm eklendi.", resourceId: row.id };
  },
});

export const updateAboutSection = adminAction({
  role: "EDITOR",
  schema: aboutSectionUpdateSchema,
  action: "about.section.updated",
  resource: "AboutSection",
  handler: async (data) => {
    await prisma.aboutSection.update({
      where: { id: data.id },
      data: {
        title: data.title,
        bodyHtml: sanitizeRichText(data.bodyHtml),
        imageId: data.imageId,
        mobileImageId: data.mobileImageId,
        alignment: data.alignment,
        isActive: data.isActive,
        i18n: data.i18n,
      },
    });
    revalidatePublic("about");
    return { message: "Bölüm güncellendi.", resourceId: data.id };
  },
});

export const deleteAboutSection = adminAction({
  role: "EDITOR",
  schema: deleteByIdSchema,
  action: "about.section.deleted",
  resource: "AboutSection",
  handler: async (data) => {
    await prisma.aboutSection.delete({ where: { id: data.id } });
    revalidatePublic("about");
    return { message: "Bölüm silindi.", resourceId: data.id };
  },
});

export const reorderAboutSections = adminAction({
  role: "EDITOR",
  schema: reorderSchema,
  action: "about.section.reordered",
  resource: "AboutSection",
  handler: async (data) => {
    await prisma.$transaction(
      data.id.map((id, i) =>
        prisma.aboutSection.update({ where: { id }, data: { order: i } }),
      ),
    );
    revalidatePublic("about");
    return { message: "Sıralama kaydedildi." };
  },
});
