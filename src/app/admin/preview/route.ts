import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/authz";
import { safeInternalPath } from "@/lib/safe-redirect";

export const runtime = "nodejs";

/** Turn on Draft Mode so an admin can preview unpublished content, then bounce
 *  to the requested public page. Auth is enforced here and by the proxy. */
export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");

  const safeTo = safeInternalPath(request.nextUrl.searchParams.get("to"), "/");

  (await draftMode()).enable();
  redirect(safeTo);
}
