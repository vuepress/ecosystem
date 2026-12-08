// The end tag of a script element ends its raw text once `</script` is
// followed by whitespace, `/` or `>`, and the tag itself ends at the next
// `>`, which may be on a later line. The trailing `[^>]*>?` therefore matches
// the browser behavior on purpose: the whole tag, including anything a
// malformed tag carries before `>`, is treated as an end tag.
const SCRIPT_END_TAG_PATTERN = /<\/script(?=[\s/>]|$)[^>]*>?/giu

/**
 * Replace every variant of the script end tag with the placeholder reveal.js
 * restores.
 *
 * Reveal.js only escapes the lowercase `</script>` when it serializes the
 * markdown back into a script template. Any other spelling, such as `</SCRIPT>`
 * or `</script >`, would terminate the template and turn the rest of the slide
 * code into markup, so every variant is replaced with the same placeholder
 * before the markdown is handed over.
 *
 * This normalization has two side effects that are accepted on purpose:
 *
 * - The variants are displayed as a lowercase `</script>`.
 * - A literal `__SCRIPT_END__` written by the author is restored to `</script>`
 *   by reveal.js, so that character sequence disappears from the slide text.
 *
 * @param markdown - Slide code to normalize / 要规范化的幻灯片代码
 * @returns Normalized slide code / 规范化后的幻灯片代码
 */
export const normalizeScriptEndTags = (markdown: string): string =>
  markdown.replaceAll(SCRIPT_END_TAG_PATTERN, '__SCRIPT_END__')
