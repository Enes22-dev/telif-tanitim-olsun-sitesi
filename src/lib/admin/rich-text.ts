/**
 * Hint shown under rich-text textareas. The stored value is always run through
 * `sanitizeRichText` (server-side) on both save and render, so anything outside
 * this list is silently dropped.
 */
export const RICH_TEXT_HINT =
  "İzin verilen HTML: <p> <br> <strong> <em> <u> <h2> <h3> <ul>/<ol>/<li> <blockquote> <a href>. Diğer etiketler kaldırılır.";
