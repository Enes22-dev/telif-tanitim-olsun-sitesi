"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import { adminAction } from "@/lib/admin/action";
import { revalidatePublic } from "@/lib/admin/revalidate";
import {
  deleteByIdSchema,
  formatDisplayNumber,
  openingHourSchema,
  phoneSchema,
  reorderSchema,
  reservationCopySchema,
  reservationLocationSchema,
} from "@/lib/admin/schemas";

export const updateReservationCopy = adminAction({
  role: "EDITOR",
  schema: reservationCopySchema,
  action: "reservation.copy.updated",
  resource: "ReservationSettings",
  handler: async (data) => {
    await prisma.reservationSettings.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        title: data.title,
        descriptionHtml: sanitizeRichText(data.descriptionHtml),
        showMobileStickyCta: data.showMobileStickyCta,
        backgroundId: data.backgroundId,
        i18n: data.i18n,
      },
      update: {
        title: data.title,
        descriptionHtml: sanitizeRichText(data.descriptionHtml),
        showMobileStickyCta: data.showMobileStickyCta,
        backgroundId: data.backgroundId,
        i18n: data.i18n,
      },
    });
    revalidatePublic("reservation");
    return { message: "Rezervasyon metni güncellendi." };
  },
});

export const updateReservationLocation = adminAction({
  role: "EDITOR",
  schema: reservationLocationSchema,
  action: "reservation.location.updated",
  resource: "SiteSettings",
  handler: async (data) => {
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });
    revalidatePublic("reservation");
    return { message: "Adres ve harita güncellendi." };
  },
});

export const addPhone = adminAction({
  role: "EDITOR",
  schema: phoneSchema.omit({ id: true }),
  action: "reservation.phone.created",
  resource: "PhoneNumber",
  handler: async (data) => {
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default" },
      update: {},
    });
    const count = await prisma.phoneNumber.count();
    const created = await prisma.phoneNumber.create({
      data: {
        settingsId: "default",
        displayNumber:
          data.displayNumber?.trim() ||
          formatDisplayNumber(data.internationalNumber),
        internationalNumber: data.internationalNumber,
        label: data.label || null,
        isActive: data.isActive,
        i18n: data.i18n,
        order: count,
      },
    });
    revalidatePublic("all");
    return { message: "Numara eklendi.", resourceId: created.id };
  },
});

export const updatePhone = adminAction({
  role: "EDITOR",
  schema: phoneSchema.extend({ id: z.string().min(1) }),
  action: "reservation.phone.updated",
  resource: "PhoneNumber",
  handler: async (data) => {
    await prisma.phoneNumber.update({
      where: { id: data.id },
      data: {
        displayNumber:
          data.displayNumber?.trim() ||
          formatDisplayNumber(data.internationalNumber),
        internationalNumber: data.internationalNumber,
        label: data.label || null,
        isActive: data.isActive,
        i18n: data.i18n,
      },
    });
    revalidatePublic("all");
    return { message: "Numara güncellendi.", resourceId: data.id };
  },
});

export const deletePhone = adminAction({
  role: "EDITOR",
  schema: deleteByIdSchema,
  action: "reservation.phone.deleted",
  resource: "PhoneNumber",
  handler: async (data) => {
    await prisma.phoneNumber.delete({ where: { id: data.id } });
    revalidatePublic("all");
    return { message: "Numara silindi.", resourceId: data.id };
  },
});

export const reorderPhones = adminAction({
  role: "EDITOR",
  schema: reorderSchema,
  action: "reservation.phone.reordered",
  resource: "PhoneNumber",
  handler: async (data) => {
    await prisma.$transaction(
      data.id.map((id, index) =>
        prisma.phoneNumber.update({ where: { id }, data: { order: index } }),
      ),
    );
    revalidatePublic("all");
    return { message: "Sıralama kaydedildi." };
  },
});

export const updateHours = adminAction({
  role: "EDITOR",
  schema: openingHourSchema,
  action: "reservation.hours.updated",
  resource: "OpeningHour",
  handler: async (data) => {
    const closed = new Set(data.closed ?? []);
    await prisma.$transaction(
      data.id.map((id, i) =>
        prisma.openingHour.update({
          where: { id },
          data: {
            opensAt: data.opensAt[i]!,
            closesAt: data.closesAt[i]!,
            isClosed: closed.has(id),
          },
        }),
      ),
    );
    revalidatePublic("reservation");
    return { message: "Çalışma saatleri güncellendi." };
  },
});
