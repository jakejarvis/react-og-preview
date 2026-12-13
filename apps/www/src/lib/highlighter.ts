import {
  createHighlighter,
  type HighlightToken,
  type HighlightTokenClass,
  type Highlighter,
} from "@tanstack/highlight/core";
import {
  css,
  diff,
  go,
  html,
  js,
  json,
  jsx,
  markdown,
  python,
  rust,
  shell,
  sql,
  ts,
  tsx,
  yaml,
} from "@tanstack/highlight/languages";

type HighlighterToken = {
  /** The token's text, without line breaks. */
  content: string;
  /** The text color, as one of the theme's syntax colors, such as `var(--syntax-keyword)`. */
  color?: string;
};

const colors: Record<HighlightTokenClass, string | undefined> = {
  attr: "var(--syntax-property)",
  "code-inline": "var(--syntax-string)",
  command: "var(--syntax-function)",
  comment: "var(--syntax-comment)",
  deleted: "var(--syntax-deleted)",
  function: "var(--syntax-function)",
  heading: "var(--syntax-keyword)",
  inserted: "var(--syntax-inserted)",
  keyword: "var(--syntax-keyword)",
  link: "var(--syntax-string)",
  literal: "var(--syntax-constant)",
  meta: "var(--syntax-keyword)",
  number: "var(--syntax-number)",
  operator: "var(--syntax-punctuation)",
  property: "var(--syntax-property)",
  selector: "var(--syntax-tag)",
  string: "var(--syntax-string)",
  tag: "var(--syntax-tag)",
  type: "var(--syntax-function)",
  variable: undefined,
};

const jsxLanguages = new Set(["jsx", "tsx"]);
const component = /^[^a-z]|\./;
const call = /(?:<(?!\s)[^()\n]*?>)?(?:\?\.)?\(|`/y;

function tokenColor(lang: string, token: HighlightToken, code: string, end: number) {
  if (token.className === "tag" && jsxLanguages.has(lang) && component.test(token.value)) {
    return colors.function;
  }
  if (token.className === "property") {
    call.lastIndex = end;
    if (call.test(code)) return colors.function;
  }
  return token.className && colors[token.className];
}

function createHighlightCode(highlighter: Highlighter) {
  return (code: string, language: string): HighlighterToken[][] | undefined => {
    const lang = highlighter.normalizeLanguage(language);
    if (lang === "plaintext") return undefined;
    const source = code.replace(/\r\n?/g, "\n");
    const { tokens } = highlighter.tokenize(source, { lang });
    const lines: HighlighterToken[][] = [[]];
    let end = 0;
    for (const token of tokens) {
      end += token.value.length;
      const color = tokenColor(lang, token, source, end);
      token.value.split("\n").forEach((content, part) => {
        if (part > 0) lines.push([]);
        if (!content) return;
        const line = lines[lines.length - 1];
        const last = line.at(-1);
        if (last && last.color === color) last.content += content;
        else line.push(color ? { content, color } : { content });
      });
    }
    return lines;
  };
}

const highlightCode = /* @__PURE__ */ createHighlightCode(
  /* @__PURE__ */ createHighlighter({
    languages: [
      css,
      diff,
      go,
      html,
      js,
      json,
      jsx,
      markdown,
      python,
      rust,
      shell,
      sql,
      ts,
      tsx,
      yaml,
    ],
  }),
);

export { highlightCode, type HighlighterToken };
