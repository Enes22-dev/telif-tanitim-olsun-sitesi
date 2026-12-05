"use server";

import { prisma } from "@/lib/prisma";
import { adminAction } from "@/lib/admin/action";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { backgroundsSchema } from "@/lib/admin/schemas";

export const updateBackgrounds = adminAction({
  role: "EDITOR",
  schema: backgroundsSchema,
  action: "backgrounds.updated",
  resource: "Backgrounds",
  handler: async (data) => {
    await prisma.backgrounds.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });
    revalidatePublic("all");
    return { message: "Arka planlar güncellendi." };
  },
});
