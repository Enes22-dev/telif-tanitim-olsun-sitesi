"use server";

import { signOut } from "@/lib/auth";
import { getSessionUser } from "@/lib/authz";
import { recordAudit } from "@/lib/audit";

export async function signOutAction(): Promise<void> {
  const user = await getSessionUser();
  if (user) {
    await recordAudit({
      action: "admin.logout",
      actorId: user.id,
      actorEmail: user.email,
    });
  }
  await signOut({ redirectTo: "/admin/login" });
}
