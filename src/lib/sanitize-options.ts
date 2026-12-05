import type { IOptions } from "sanitize-html";

/**
 * The rich-text allowlist, shared by the runtime sanitizer (`src/lib/sanitize.ts`,
 * server-only) and the seed (`prisma/seed.ts`, plain Node). A conservative
 * editorial subset — no scripts, styles, iframes, event handlers, classes.
 */
export const RICH_TEXT_SANITIZE_OPTIONS: IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "blockquote",
    "ul",
    "ol",
    "li",
    "h2",
    "h3",
    "h4",
    "a",
    "hr",
    "span",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    span: [],
  },
  allowedSchemes: ["https", "mailto", "tel"],
  allowedSchemesAppliedToAttributes: ["href"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  nonTextTags: ["style", "script", "textarea", "option", "noscript"],
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      return {
        tagName,
        attribs: external
          ? { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" }
          : attribs,
      };
    },
  },
};
