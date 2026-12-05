import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safeInternalPath } from "@/lib/safe-redirect";

export const runtime = "nodejs";

/** Turn Draft Mode off and return to the given public page. Public path so the
 *  preview banner's "exit" link works from the site itself. */
export async function GET(request: NextRequest) {
  const safeTo = safeInternalPath(request.nextUrl.searchParams.get("to"), "/");

  (await draftMode()).disable();
  redirect(safeTo);
}
