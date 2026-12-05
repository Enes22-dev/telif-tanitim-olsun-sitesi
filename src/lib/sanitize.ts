import "server-only";
import sanitizeHtml from "sanitize-html";
import { RICH_TEXT_SANITIZE_OPTIONS } from "@/lib/sanitize-options";

/**
 * Sanitizer for admin-authored rich text. The output is rendered with
 * `dangerouslySetInnerHTML` on public pages, so only a conservative editorial
 * subset is allowed — see {@link RICH_TEXT_SANITIZE_OPTIONS}.
 */
export function sanitizeRichText(dirty: string): string {
  return sanitizeHtml(dirty ?? "", RICH_TEXT_SANITIZE_OPTIONS);
}

/** Strip all HTML — for plain-text fields that must never contain markup. */
export function stripHtml(dirty: string): string {
  return sanitizeHtml(dirty ?? "", {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: "discard",
    nonTextTags: ["style", "script", "textarea", "option", "noscript"],
  }).trim();
}
