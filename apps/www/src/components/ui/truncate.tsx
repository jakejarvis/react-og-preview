"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cva, type VariantProps } from "@/lib/utils";

const ELLIPSIS = "…";

const truncateVariants = cva({
  base: "relative min-w-0 overflow-hidden whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  variants: {
    position: {
      end: "block text-ellipsis",
      middle: "grid grid-cols-[minmax(0,1fr)]",
    },
  },
});

const INTERACTIVE =
  "a[href], button, input, select, textarea, summary, label, [contenteditable]:not([contenteditable='false']), [role='button'], [role='link'], [role='checkbox'], [role='radio'], [role='switch'], [role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio'], [role='option'], [role='tab'], [role='treeitem'], [role='gridcell']";

const FOCUSABLE = "[tabindex]:not([tabindex='-1'])";

function scrolls(element: Element) {
  const { overflowX, overflowY } = getComputedStyle(element);
  return /(auto|scroll|overlay)/.test(overflowX + overflowY);
}

function interactiveAncestor(element: HTMLElement) {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent.matches(INTERACTIVE)) return parent;
    if (parent.matches(FOCUSABLE) && !scrolls(parent)) return parent;
  }
  return null;
}

const graphemes =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

const resizeCallbacks = new WeakMap<Element, () => void>();
let resizeObserver: ResizeObserver | undefined;

function observeResize(elements: Element[], callback: () => void) {
  resizeObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) resizeCallbacks.get(entry.target)?.();
  });
  const observer = resizeObserver;
  for (const element of elements) {
    resizeCallbacks.set(element, callback);
    observer.observe(element);
  }
  return () => {
    for (const element of elements) {
      resizeCallbacks.delete(element);
      observer.unobserve(element);
    }
  };
}

function graphemeOffsets(text: string) {
  const offsets = [0];
  const parts = graphemes
    ? Array.from(graphemes.segment(text), ({ segment }) => segment)
    : Array.from(text);
  for (const part of parts) offsets.push(offsets[offsets.length - 1] + part.length);
  return offsets;
}

function rangeWidth(range: Range, node: Text, start: number, end: number) {
  if (start >= end) return 0;
  range.setStart(node, start);
  range.setEnd(node, end);
  return range.getBoundingClientRect().width;
}

function contentWidth(element: HTMLElement) {
  const style = getComputedStyle(element);
  return (
    element.getBoundingClientRect().width -
    Number.parseFloat(style.paddingLeft) -
    Number.parseFloat(style.paddingRight) -
    Number.parseFloat(style.borderLeftWidth) -
    Number.parseFloat(style.borderRightWidth)
  );
}

function fitMiddle(text: string, node: Text, ellipsis: number, available: number) {
  const range = document.createRange();
  const offsets = graphemeOffsets(text);
  const count = offsets.length - 1;
  const cut = (keep: number): [number, number] => {
    const head = Math.ceil(keep / 2);
    const tailFrom = offsets[count - (keep - head)];
    return [
      text.slice(0, offsets[head]).trimEnd().length,
      text.length - text.slice(tailFrom).trimStart().length,
    ];
  };
  const width = ([headEnd, tailStart]: [number, number]) =>
    rangeWidth(range, node, 0, headEnd) +
    ellipsis +
    rangeWidth(range, node, tailStart, text.length);
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const keep = Math.ceil((low + high) / 2);
    if (width(cut(keep)) <= available) low = keep;
    else high = keep - 1;
  }
  return cut(low);
}

type Fit = {
  text: string;
  truncated: boolean;
  cut: [number, number] | null;
  nested: boolean;
};

function Truncate({
  children,
  position = "end",
  tooltip = true,
  ref,
  className,
  tabIndex,
  render,
  ...props
}: Omit<useRender.ComponentProps<"span">, "children"> & {
  /** The text, which stays on one line. */
  children: string;
  /** Where the ellipsis goes when the text doesn't fit. */
  position?: VariantProps<typeof truncateVariants>["position"];
  /** Shows the full text in a tooltip while it's truncated. */
  tooltip?: boolean;
}) {
  const rootRef = React.useRef<HTMLSpanElement | null>(null);
  const sizerRef = React.useRef<HTMLSpanElement>(null);
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const attached = React.useRef<{ root: HTMLElement; ancestor: HTMLElement | null } | null>(null);
  const [tooltipOpen, setTooltipOpen] = React.useState(false);
  const [fit, setFit] = React.useState<Fit>({
    text: children,
    truncated: false,
    cut: null,
    nested: false,
  });
  const wrapped = tooltip && fit.truncated;

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    const measurer = measureRef.current;
    if (!root || !measurer) return undefined;
    if (attached.current?.root !== root) {
      attached.current = { root, ancestor: interactiveAncestor(root) };
    }
    const nested = attached.current.ancestor !== null;
    const range = document.createRange();
    const measure = () => {
      const node = measurer.firstChild;
      let truncated = false;
      let cut: [number, number] | null = null;
      if (node instanceof Text && node.length > 0) {
        const full = rangeWidth(range, node, 0, node.length);
        if (position === "middle") {
          const available = sizerRef.current?.getBoundingClientRect().width ?? 0;
          truncated = full - available > 0.01;
          if (truncated) {
            const ellipsis = measurer.lastElementChild?.getBoundingClientRect().width ?? 0;
            cut = fitMiddle(children, node, ellipsis, available - 0.5);
          }
        } else {
          truncated = full - contentWidth(root) > 0.01;
        }
      }
      setFit((previous) =>
        previous.text === children &&
        previous.truncated === truncated &&
        previous.nested === nested &&
        previous.cut?.[0] === cut?.[0] &&
        previous.cut?.[1] === cut?.[1]
          ? previous
          : { text: children, truncated, cut, nested },
      );
    };
    const pending = { frame: 0 };
    const schedule = () => {
      cancelAnimationFrame(pending.frame);
      pending.frame = requestAnimationFrame(measure);
    };
    measure();
    const unobserve = observeResize([root, measurer], schedule);
    return () => {
      cancelAnimationFrame(pending.frame);
      unobserve();
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [children, position, wrapped]);

  const current = fit.text === children;
  const truncated = current && fit.truncated;
  const cut = position === "middle" && current ? fit.cut : null;
  const open = tooltip && truncated;
  const followFocus = open && fit.nested;

  React.useEffect(() => {
    const ancestor = attached.current?.ancestor;
    if (!followFocus || !ancestor) return undefined;
    const sync = () => setTooltipOpen(ancestor.matches(":focus-visible"));
    const close = (event: FocusEvent) => {
      if (event.target === ancestor) setTooltipOpen(false);
    };
    if (ancestor.matches(":focus-visible")) setTooltipOpen(true);
    ancestor.addEventListener("focusin", sync);
    ancestor.addEventListener("focusout", close);
    return () => {
      ancestor.removeEventListener("focusin", sync);
      ancestor.removeEventListener("focusout", close);
    };
  }, [followFocus]);

  const measurer = (
    <span
      ref={measureRef}
      data-slot="truncate-measure"
      aria-hidden
      className="pointer-events-none invisible absolute inset-s-0 top-0 w-max select-none"
    >
      {children}
      <span data-slot="truncate-measure-ellipsis">{ELLIPSIS}</span>
    </span>
  );

  const content =
    position === "middle" ? (
      <>
        <span
          ref={sizerRef}
          data-slot="truncate-sizer"
          aria-hidden
          className="invisible col-start-1 row-start-1 truncate select-none"
        >
          {children}
        </span>
        <span
          data-slot="truncate-text"
          aria-hidden={cut ? true : undefined}
          className="col-start-1 row-start-1 truncate"
        >
          {cut ? (
            <>
              {children.slice(0, cut[0])}
              <span data-slot="truncate-ellipsis" className="select-none">
                {ELLIPSIS}
              </span>
              <span data-slot="truncate-hidden" className="sr-only">
                {children.slice(cut[0], cut[1])}
              </span>
              {children.slice(cut[1])}
            </>
          ) : (
            children
          )}
        </span>
        {cut && (
          <span data-slot="truncate-label" className="sr-only select-none">
            {children}
          </span>
        )}
        {measurer}
      </>
    ) : (
      <>
        {children}
        {measurer}
      </>
    );

  const root = useRender({
    defaultTagName: "span",
    ref: ref ? [rootRef, ref] : rootRef,
    props: mergeProps<"span">(
      {
        tabIndex: tabIndex ?? (open && !fit.nested ? 0 : undefined),
        className: truncateVariants({ position, className }),
        children: content,
      },
      props,
    ),
    render,
    state: { slot: "truncate", position, truncated },
  });

  if (!wrapped) return root;

  return (
    <Tooltip disabled={!open} open={tooltipOpen} onOpenChange={setTooltipOpen}>
      <TooltipTrigger openOnTap={open && !fit.nested} render={root} />
      <TooltipContent className="wrap-anywhere">{children}</TooltipContent>
    </Tooltip>
  );
}

export { Truncate };
