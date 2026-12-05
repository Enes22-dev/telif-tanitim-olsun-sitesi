"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import { adminAction } from "@/lib/admin/action";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { mergeI18n } from "@/lib/admin/i18n-merge";
import {
  deleteByIdSchema,
  heroSchema,
  homeIntroSchema,
  homeReserveSchema,
  homepageSectionCreateSchema,
  homepageSectionUpdateSchema,
  homepageValueSchema,
  menuPreviewSchema,
  reorderSchema,
} from "@/lib/admin/schemas";

function sectionData(d: z.infer<typeof homepageSectionCreateSchema>) {
  return {
    type: d.type,
    title: d.title,
    subtitle: d.subtitle,
    bodyHtml: sanitizeRichText(d.bodyHtml),
    imageId: d.imageId,
    mobileImageId: d.mobileImageId,
    videoId: d.videoId,
    alignment: d.alignment,
    animation: d.animation,
    isActive: d.isActive,
    status: d.status,
    publishedAt: d.status === "PUBLISHED" ? new Date() : null,
    ctaEnabled: d.ctaEnabled,
    ctaLabel: d.ctaLabel ?? null,
    ctaType: (d.ctaType as "INTERNAL" | "EXTERNAL" | "PHONE" | "SCROLL" | undefined) ?? null,
    ctaHref: d.ctaHref || null,
    ctaTarget: d.ctaTarget,
    i18n: d.i18n,
  };
}

/** Upsert the Hero singleton, merging only this sub-form's translated fields. */
async function saveHero(
  data: Record<string, unknown> & {
    i18n: Record<string, Record<string, string>>;
  },
  ownedFields: string[],
) {
  const { i18n, ...fields } = data;
  const existing = await prisma.hero.findUnique({
    where: { id: "default" },
    select: { i18n: true },
  });
  const merged = mergeI18n(existing?.i18n, i18n, ownedFields);
  await prisma.hero.upsert({
    where: { id: "default" },
    create: { id: "default", ...fields, i18n: merged },
    update: { ...fields, i18n: merged },
  });
  revalidatePublic("home");
}

export const updateHero = adminAction({
  role: "EDITOR",
  schema: heroSchema,
  action: "home.hero.updated",
  resource: "Hero",
  handler: async (data) => {
    await saveHero(data, ["title", "subtitle"]);
    return { message: "Hero güncellendi." };
  },
});

export const updateHomeIntro = adminAction({
  role: "EDITOR",
  schema: homeIntroSchema,
  action: "home.intro.updated",
  resource: "Hero",
  handler: async (data) => {
    await saveHero(data, ["introEyebrow", "introTitle", "introBody"]);
    return { message: "Giriş bölümü güncellendi." };
  },
});

export const updateHomeReserve = adminAction({
  role: "EDITOR",
  schema: homeReserveSchema,
  action: "home.reserve.updated",
  resource: "Hero",
  handler: async (data) => {
    await saveHero(data, ["reserveTitle", "reserveBody", "reserveCtaLabel"]);
    return { message: "Rezervasyon bölümü güncellendi." };
  },
});

export const updateMenuPreview = adminAction({
  role: "EDITOR",
  schema: menuPreviewSchema,
  action: "home.menu.updated",
  resource: "Hero",
  handler: async (data) => {
    await saveHero(data, [
      "menuEyebrow",
      "menuTitle",
      "menuBody",
      "menuCtaLabel",
    ]);
    return { message: "Menü bölümü güncellendi." };
  },
});


export const createSection = adminAction({
  role: "EDITOR",
  schema: homepageSectionCreateSchema,
  action: "home.section.created",
  resource: "HomepageSection",
  handler: async (data) => {
    const count = await prisma.homepageSection.count();
    const row = await prisma.homepageSection.create({
      data: { ...sectionData(data), order: count },
    });
    revalidatePublic("home");
    return { message: "Bölüm eklendi.", resourceId: row.id };
  },
});

export const updateSection = adminAction({
  role: "EDITOR",
  schema: homepageSectionUpdateSchema,
  action: "home.section.updated",
  resource: "HomepageSection",
  handler: async (data) => {
    const { id, ...rest } = data;
    await prisma.homepageSection.update({
      where: { id },
      data: sectionData(rest),
    });
    revalidatePublic("home");
    return {
      message: rest.status === "PUBLISHED" ? "Kaydedildi ve yayında." : "Taslak kaydedildi.",
      resourceId: id,
    };
  },
});

export const deleteSection = adminAction({
  role: "EDITOR",
  schema: deleteByIdSchema,
  action: "home.section.deleted",
  resource: "HomepageSection",
  handler: async (data) => {
    await prisma.homepageSection.delete({ where: { id: data.id } });
    revalidatePublic("home");
    return { message: "Bölüm silindi.", resourceId: data.id };
  },
});

export const reorderSections = adminAction({
  role: "EDITOR",
  schema: reorderSchema,
  action: "home.section.reordered",
  resource: "HomepageSection",
  handler: async (data) => {
    await prisma.$transaction(
      data.id.map((id, i) =>
        prisma.homepageSection.update({ where: { id }, data: { order: i } }),
      ),
    );
    revalidatePublic("home");
    return { message: "Sıralama kaydedildi." };
  },
});

export const updateValue = adminAction({
  role: "EDITOR",
  schema: homepageValueSchema.extend({ id: z.string().min(1) }),
  action: "home.value.updated",
  resource: "HomepageValue",
  handler: async (data) => {
    await prisma.homepageValue.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description,
        isActive: data.isActive,
        i18n: data.i18n,
      },
    });
    revalidatePublic("home");
    return { message: "Değer güncellendi.", resourceId: data.id };
  },
});

