import type { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import {
  CodeBlockActions,
  CodeBlockCopy,
  CodeBlockDownload,
  CodeBlockHeader,
  CodeBlockRoot,
  CodeBlockTitle,
  CodeBlockWrap,
  type CodeBlockChangeEventDetails,
} from "@/components/ui/code-block-client";
import type { highlightCode } from "@/lib/highlighter";
import { cva } from "@/lib/utils";

type CodeBlockToken = {
  /** The token's text, without line breaks. */
  content: string;
  /** The text color, such as `var(--syntax-keyword)`. */
  color?: string;
  /** A class for the token, for highlighters that color code with classes, such as highlight.js or Prism, rather than with colors. */
  className?: string;
  /** The background color, as Shiki and Highlights give terminal output. */
  bgColor?: string;
  /** Shiki's font style flags: 1 for italic, 2 for bold, 4 for underline and 8 for strikethrough. */
  fontStyle?: number;
  /** More styles for the token, such as the custom properties Shiki gives each theme. */
  htmlStyle?: Record<string, string>;
};

type CodeBlockProps = useRender.ComponentProps<"div"> & {
  /** The code shown and copied. */
  code: string;
  /** The code's language, such as `tsx` or `bash`. Code Block highlights the code in it where it renders, on the server in a server component. Set on the block as `data-language`. */
  language?: string;
  /** Tokens from another highlighter, in place of Code Block's own: an array of tokens for each line of `code`. A line whose tokens don't spell out its text, such as one that changed since it was highlighted, stays plain. */
  tokens?: CodeBlockTokens;
  /** Shows line numbers in a gutter that stays in place while long lines scroll. */
  lineNumbers?: boolean;
  /** The number of the first line, when `lineNumbers` is set. */
  startLine?: number;
  /** Lines to emphasize, by their position in `code`, starting at 1. Each one is tinted, and its line number stands out. */
  highlightedLines?: number[];
  /** Lines the change adds, by their position in `code`, starting at 1. Each one is tinted and marked with a `+`. */
  addedLines?: number[];
  /** Lines the change removes, by their position in `code`, starting at 1. Each one is tinted and marked with a `−`, takes no line number and isn't copied. */
  removedLines?: number[];
  /** Read by screen readers before each added line. */
  addedLabel?: React.ReactNode;
  /** Read by screen readers before each removed line. */
  removedLabel?: React.ReactNode;
  /** Read by screen readers before each highlighted line. */
  highlightedLabel?: React.ReactNode;
  /** Names the code for screen readers while long lines scroll, which makes it a focusable region. A `CodeBlockTitle` names it instead. */
  label?: string;
  /** Whether long lines wrap instead of scrolling, when wrapping is controlled. */
  wrap?: boolean;
  /** Whether long lines wrap initially, when wrapping is uncontrolled. */
  defaultWrap?: boolean;
  /** Called when a `CodeBlockWrap` turns wrapping on or off. Calling `eventDetails.cancel()` keeps the current setting. */
  onWrapChange?: (wrap: boolean, eventDetails: CodeBlockChangeEventDetails) => void;
  /** Collapses longer code to show this many lines, with the next fading out under a button that expands it. */
  collapsedLines?: number;
  /** Whether collapsed code is shown in full, when the state is controlled. */
  expanded?: boolean;
  /** Whether collapsed code is shown in full initially, when the state is uncontrolled. */
  defaultExpanded?: boolean;
  /** Called when the button expands or collapses the code. Calling `eventDetails.cancel()` keeps the code as it is. */
  onExpandedChange?: (expanded: boolean, eventDetails: CodeBlockChangeEventDetails) => void;
  /** The button's label while the code is collapsed. */
  expandLabel?: React.ReactNode;
  /** The button's label while the code is shown in full. */
  collapseLabel?: React.ReactNode;
  /** A `CodeBlockHeader`, or a `CodeBlockActions` that floats over the code's top corner. Without children, a copy button floats there. */
  children?: React.ReactNode;
};

function occurrenceKeys(values: string[]) {
  const seen = new Map<string, number>();
  return values.map((value) => {
    const count = seen.get(value) ?? 0;
    seen.set(value, count + 1);
    return `${count}:${value}`;
  });
}

function tokenStyle({ color, bgColor, fontStyle, htmlStyle }: CodeBlockToken) {
  const flags = fontStyle && fontStyle > 0 ? fontStyle : 0;
  const decorations = [flags & 4 && "underline", flags & 8 && "line-through"].filter(Boolean);
  const style: React.CSSProperties = {
    color,
    backgroundColor: bgColor,
    fontStyle: flags & 1 ? "italic" : undefined,
    fontWeight: flags & 2 ? "bold" : undefined,
    textDecorationLine: decorations.length > 0 ? decorations.join(" ") : undefined,
  };
  for (const [key, value] of Object.entries(htmlStyle ?? {})) {
    const property = key.startsWith("--")
      ? key
      : key.replace(/-(\w)/g, (_, char: string) => char.toUpperCase());
    Object.assign(style, { [property]: value });
  }
  return Object.values(style).some((value) => value !== undefined) ? style : undefined;
}

function renderTokens(tokens: ReadonlyArray<CodeBlockToken>) {
  return tokens.map((token, index) => {
    const style = tokenStyle(token);
    return style || token.className ? (
      <span key={index} className={token.className} style={style}>
        {token.content}
      </span>
    ) : (
      <React.Fragment key={index}>{token.content}</React.Fragment>
    );
  });
}

type CodeBlockTokens = ReadonlyArray<ReadonlyArray<CodeBlockToken>>;

let highlighterLoad: Promise<typeof highlightCode> | undefined;

function loadHighlighter() {
  highlighterLoad ??= import("@/lib/highlighter").then((module) => module.highlightCode);
  return highlighterLoad;
}

if (typeof window === "undefined") void loadHighlighter();

function CodeBlockHighlight({
  code,
  language,
  render,
}: {
  code: string;
  language: string;
  render: (tokens: CodeBlockTokens | undefined) => React.ReactNode;
}) {
  const highlight = React.use(loadHighlighter());
  const tokens = React.useMemo(() => highlight(code, language), [highlight, code, language]);
  return render(tokens);
}

type CodeBlockDiff = "added" | "removed";

const codeBlockDiffMarkerVariants = cva({
  base: "w-4 text-center",
  variants: {
    diff: {
      added:
        "after:text-success-text after:content-['+'] supports-[content:'x'_/_'']:after:content-['+'_/_'']",
      removed:
        "after:text-danger-text after:content-['−'] supports-[content:'x'_/_'']:after:content-['−'_/_'']",
    },
  },
});

const codeBlockCodeVariants = cva({
  base: "block text-fg *:relative *:block *:min-h-lh *:px-3 group-has-[>[data-slot=code-block-actions]>button]/code-block:*:first:pr-11 group-has-[>[data-slot=code-block-actions]>button:nth-of-type(2)]/code-block:*:first:pr-18 group-has-[>[data-slot=code-block-actions]>button:nth-of-type(3)]/code-block:*:first:pr-25 *:data-highlighted:bg-pressed group-data-wrap/code-block:*:data-highlighted:before:text-fg-muted",
  variants: {
    gutter: {
      true: "group-data-wrap/code-block:*:data-highlighted:shadow-[inset_2px_0_var(--fg-muted)]",
      false: "*:data-highlighted:shadow-[inset_2px_0_var(--fg-muted)]",
    },
    diff: {
      true: "group-data-wrap/code-block:*:data-diff:after:absolute group-data-wrap/code-block:*:data-diff:after:top-0 group-data-wrap/code-block:*:data-diff:after:w-4 group-data-wrap/code-block:*:data-diff:after:text-center group-data-wrap/code-block:*:data-diff:after:select-none *:data-[diff=added]:bg-syntax-inserted-subtle group-data-wrap/code-block:*:data-[diff=added]:shadow-[inset_2px_0_var(--syntax-inserted)] group-data-wrap/code-block:*:data-[diff=added]:after:text-success-text group-data-wrap/code-block:*:data-[diff=added]:after:content-['+'] *:data-[diff=removed]:bg-syntax-deleted-subtle group-data-wrap/code-block:*:data-[diff=removed]:shadow-[inset_2px_0_var(--syntax-deleted)] group-data-wrap/code-block:*:data-[diff=removed]:after:text-danger-text group-data-wrap/code-block:*:data-[diff=removed]:after:content-['−'] supports-[content:'x'_/_'']:group-data-wrap/code-block:*:data-[diff=added]:after:content-['+'_/_''] supports-[content:'x'_/_'']:group-data-wrap/code-block:*:data-[diff=removed]:after:content-['−'_/_'']",
      false: null,
    },
    lineNumbers: {
      true: "group-data-wrap/code-block:*:before:absolute group-data-wrap/code-block:*:before:left-3 group-data-wrap/code-block:*:before:w-(--code-block-gutter) group-data-wrap/code-block:*:before:text-right group-data-wrap/code-block:*:before:text-fg-faint group-data-wrap/code-block:*:before:tabular-nums group-data-wrap/code-block:*:before:content-[attr(data-line-number)] group-data-wrap/code-block:*:before:select-none supports-[content:attr(x)_/_'']:group-data-wrap/code-block:*:before:content-[attr(data-line-number)_/_'']",
      false: null,
    },
  },
  compoundVariants: [
    {
      gutter: true,
      lineNumbers: true,
      diff: true,
      class: "group-data-wrap/code-block:*:pl-[calc(var(--code-block-gutter)+--spacing(10))]",
    },
    {
      gutter: true,
      lineNumbers: true,
      diff: false,
      class: "group-data-wrap/code-block:*:pl-[calc(var(--code-block-gutter)+--spacing(7))]",
    },
    {
      gutter: true,
      lineNumbers: false,
      class: "group-data-wrap/code-block:*:pl-8",
    },
    {
      diff: true,
      lineNumbers: true,
      class:
        "group-data-wrap/code-block:*:data-diff:after:left-[calc(var(--code-block-gutter)+--spacing(3))]",
    },
    {
      diff: true,
      lineNumbers: false,
      class: "group-data-wrap/code-block:*:data-diff:after:left-1",
    },
  ],
});

const codeBlockGutterVariants = cva({
  base: "shrink-0 py-2.5 whitespace-pre text-fg-faint tabular-nums select-none *:flex *:min-h-lh group-data-wrap/code-block:hidden *:data-highlighted:bg-pressed *:data-highlighted:text-fg-muted *:data-highlighted:shadow-[inset_2px_0_var(--fg-muted)]",
  variants: {
    lineNumbers: {
      true: "*:pl-3",
      false: "*:pl-1",
    },
    diff: {
      true: "*:data-[diff=added]:bg-syntax-inserted-subtle *:data-[diff=added]:shadow-[inset_2px_0_var(--syntax-inserted)] *:data-[diff=removed]:bg-syntax-deleted-subtle *:data-[diff=removed]:shadow-[inset_2px_0_var(--syntax-deleted)]",
      false: "*:pr-1",
    },
  },
});

function CodeBlock({
  code,
  tokens: tokensProp,
  language,
  lineNumbers = false,
  startLine = 1,
  highlightedLines,
  addedLines,
  removedLines,
  addedLabel = "Added",
  removedLabel = "Removed",
  highlightedLabel = "Highlighted",
  label = "Code",
  wrap,
  defaultWrap = false,
  onWrapChange,
  collapsedLines,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  expandLabel = "Expand",
  collapseLabel = "Collapse",
  style,
  children,
  ...props
}: CodeBlockProps) {
  const text = React.useMemo(() => code.replace(/\r?\n$/, "").split(/\r?\n/), [code]);
  const keys = occurrenceKeys(text);
  const added = new Set(addedLines);
  const removed = new Set(removedLines);
  const diffs = text.map((_, index): CodeBlockDiff | undefined =>
    removed.has(index + 1) ? "removed" : added.has(index + 1) ? "added" : undefined,
  );
  const diff = diffs.some(Boolean);
  const highlighted = new Set(highlightedLines);
  const numbers: Array<number | undefined> = [];
  let nextNumber = startLine;
  for (const lineDiff of diffs) numbers.push(lineDiff === "removed" ? undefined : nextNumber++);
  const lineEnding = code.includes("\r\n") ? "\r\n" : "\n";
  const copied =
    removed.size > 0
      ? text.filter((_, index) => !removed.has(index + 1)).join(lineEnding) +
        (code.endsWith("\n") ? lineEnding : "")
      : code;
  const gutter = lineNumbers || diff;
  const collapsible = collapsedLines !== undefined && text.length > collapsedLines + 1;

  const renderCode = (tokens: CodeBlockTokens | undefined) => (
    <code
      data-slot="code-block-code"
      className={codeBlockCodeVariants({ gutter, diff, lineNumbers })}
    >
      {text.map((line, index) => {
        const lineTokens = tokens?.[index];
        const content =
          lineTokens && lineTokens.map((token) => token.content).join("") === line
            ? renderTokens(lineTokens)
            : line;
        const lineDiff = diffs[index];
        const lineHighlighted = !lineDiff && highlighted.has(index + 1);
        return (
          <span
            key={keys[index]}
            data-slot="code-block-line"
            data-diff={lineDiff}
            data-highlighted={lineHighlighted ? "" : undefined}
            data-line-number={lineNumbers ? numbers[index] : undefined}
          >
            {(lineDiff || lineHighlighted) && (
              <span className="sr-only select-none">
                {lineDiff === "added"
                  ? addedLabel
                  : lineDiff === "removed"
                    ? removedLabel
                    : highlightedLabel}{" "}
              </span>
            )}
            {line === "" ? "\n" : content}
          </span>
        );
      })}
    </code>
  );

  return (
    <CodeBlockRoot
      code={copied}
      language={language}
      label={label}
      collapsible={collapsible}
      wrap={wrap}
      defaultWrap={defaultWrap}
      onWrapChange={onWrapChange}
      expanded={expanded}
      defaultExpanded={defaultExpanded}
      onExpandedChange={onExpandedChange}
      expandLabel={expandLabel}
      collapseLabel={collapseLabel}
      style={
        {
          "--code-block-gutter": `${Math.max(2, String(nextNumber - 1).length)}ch`,
          "--code-block-collapsed-lines": collapsedLines,
          ...style,
        } as React.CSSProperties
      }
      gutter={
        gutter && (
          <div
            aria-hidden="true"
            data-slot="code-block-gutter"
            className={codeBlockGutterVariants({ lineNumbers, diff })}
          >
            {text.map((_, index) => {
              const lineDiff = diffs[index];
              return (
                <div
                  key={keys[index]}
                  data-diff={lineDiff}
                  data-highlighted={!lineDiff && highlighted.has(index + 1) ? "" : undefined}
                >
                  {lineNumbers && (
                    <span className="w-(--code-block-gutter) text-right">{numbers[index]}</span>
                  )}
                  {diff && <span className={codeBlockDiffMarkerVariants({ diff: lineDiff })} />}
                </div>
              );
            })}
          </div>
        )
      }
      lines={
        <pre
          translate="no"
          data-slot="code-block-content"
          className="w-fit min-w-full py-2.5 [tab-size:2] group-data-wrap/code-block:w-full group-data-wrap/code-block:min-w-0 group-data-wrap/code-block:wrap-anywhere group-data-wrap/code-block:whitespace-pre-wrap"
        >
          {tokensProp || !language ? (
            renderCode(tokensProp)
          ) : (
            <React.Suspense fallback={renderCode(undefined)}>
              <CodeBlockHighlight code={code} language={language} render={renderCode} />
            </React.Suspense>
          )}
        </pre>
      }
      {...props}
    >
      {children === undefined ? (
        <CodeBlockActions>
          <CodeBlockCopy />
        </CodeBlockActions>
      ) : (
        children
      )}
    </CodeBlockRoot>
  );
}

export {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockWrap,
  CodeBlockDownload,
  CodeBlockCopy,
  type CodeBlockProps,
  type CodeBlockToken,
  type CodeBlockChangeEventDetails,
};
