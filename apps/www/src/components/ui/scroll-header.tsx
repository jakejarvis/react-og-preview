"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { useScrollContainer } from "@/hooks/use-scroll-container";
import { useSettled } from "@/hooks/use-settled";
import { cn } from "@/lib/utils";

type ScrollHeaderContextValue = {
  height: number;
  offset: number;
  root?: React.RefObject<HTMLElement | null>;
};

const ScrollHeaderContext = React.createContext<ScrollHeaderContextValue>({
  height: 0,
  offset: 0,
});

function nextVisibleSibling(element: Element) {
  let next = element.nextElementSibling;
  while (next && next.getClientRects().length === 0) next = next.nextElementSibling;
  return next;
}

const scrollPaddings = new WeakMap<HTMLElement, { base: string; values: Map<Element, number> }>();

function setScrollPadding(container: HTMLElement, header: Element, value: number | null) {
  let entry = scrollPaddings.get(container);
  if (!entry) {
    entry = { base: container.style.getPropertyValue("scroll-padding-top"), values: new Map() };
    scrollPaddings.set(container, entry);
  }
  if (value === null) entry.values.delete(header);
  else entry.values.set(header, value);
  if (entry.values.size > 0) {
    container.style.setProperty("scroll-padding-top", `${Math.max(...entry.values.values())}px`);
    return;
  }
  if (entry.base) container.style.setProperty("scroll-padding-top", entry.base);
  else container.style.removeProperty("scroll-padding-top");
  scrollPaddings.delete(container);
}

function ScrollHeader({
  offset = 0,
  root,
  scrollPadding = true,
  onScrolledChange,
  className,
  style,
  render,
  ref,
  ...props
}: useRender.ComponentProps<"header"> & {
  /** How far below the top of the scroll container the header sticks, in pixels. */
  offset?: number;
  /** The scroll container. Defaults to the nearest ancestor that scrolls, or the page. */
  root?: React.RefObject<HTMLElement | null>;
  /** Sets the scroll container's `scroll-padding-top` to the header's height, so links to anchors and focused fields land below it. */
  scrollPadding?: boolean;
  /** Called when content starts or stops scrolling beneath the header. */
  onScrolledChange?: (scrolled: boolean) => void;
}) {
  const headerRef = React.useRef<HTMLElement>(null);
  const [height, setHeight] = React.useState(0);
  const [scrolled, setScrolled] = React.useState(false);
  const { container: scroller } = useScrollContainer(headerRef, { root });
  const settled = useSettled();
  const reported = React.useRef(false);
  const report = React.useEffectEvent((next: boolean) => {
    setScrolled(next);
    if (next === reported.current) return;
    reported.current = next;
    onScrolledChange?.(next);
  });

  React.useEffect(() => {
    const header = headerRef.current;
    if (!header || !scroller) return undefined;
    const source = scroller;
    const pending = { frame: 0 };
    const update = () => {
      pending.frame = 0;
      const next = nextVisibleSibling(header);
      report(
        !!next && next.getBoundingClientRect().top < header.getBoundingClientRect().bottom - 0.5,
      );
    };
    const schedule = () => {
      if (!pending.frame) pending.frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(() => {
      setHeight(header.offsetHeight);
      schedule();
    });
    source.addEventListener("scroll", schedule, { passive: true });
    observer.observe(header);
    update();
    return () => {
      source.removeEventListener("scroll", schedule);
      observer.disconnect();
      cancelAnimationFrame(pending.frame);
    };
  }, [scroller]);

  React.useEffect(() => {
    const header = headerRef.current;
    if (!scrollPadding || !height || !header || !scroller) return undefined;
    const container = scroller instanceof HTMLElement ? scroller : document.documentElement;
    setScrollPadding(container, header, height + offset);
    return () => setScrollPadding(container, header, null);
  }, [scrollPadding, height, offset, scroller]);

  const context = React.useMemo(() => ({ height, offset, root }), [height, offset, root]);

  const element = useRender({
    defaultTagName: "header",
    render,
    ref: ref ? [headerRef, ref] : headerRef,
    state: { slot: "scroll-header", scrolled },
    props: mergeProps<"header">(
      {
        className: cn(
          "sticky z-40 rounded-t-[inherit] border-b-[0.5px] border-transparent data-scrolled:frosted-top data-scrolled:border-line-subtle data-scrolled:bg-backdrop/70",
          settled && "transition-[background-color,border-color] duration-move ease-out",
          className,
        ),
        style: { top: offset, ...style },
      },
      props,
    ),
  });

  return <ScrollHeaderContext.Provider value={context}>{element}</ScrollHeaderContext.Provider>;
}

function ScrollHeaderTitle({
  watch,
  className,
  render,
  ...props
}: Omit<useRender.ComponentProps<"span">, "aria-hidden"> & {
  /** The page's own heading. The title slides up into the header once that heading has scrolled under it. */
  watch: React.RefObject<HTMLElement | null>;
}) {
  const { height, offset, root } = React.useContext(ScrollHeaderContext);
  const [past, setPast] = React.useState(false);
  const enabled = height > 0;
  const margin = Math.max(0, Math.round(offset + height));
  const { container: scroller } = useScrollContainer(watch, { root });

  React.useEffect(() => {
    const element = watch.current;
    if (!element || !enabled || !scroller) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const top = entry.rootBounds?.top ?? 0;
        setPast(!entry.isIntersecting && entry.boundingClientRect.bottom <= top + 1);
      },
      {
        root: scroller instanceof HTMLElement ? scroller : null,
        rootMargin: `${-margin}px 0px 0px 0px`,
        threshold: [0, 1],
      },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [watch, scroller, margin, enabled]);

  const shown = enabled && past;
  const settled = useSettled({ enabled: height > 0 });
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        "aria-hidden": true,
        className: cn(
          "block min-w-0 truncate text-sm font-medium text-fg not-data-shown:pointer-events-none not-data-shown:opacity-0 motion-safe:not-data-shown:translate-y-1.5",
          settled &&
            "transition-[opacity,translate] duration-move ease-out not-data-shown:duration-150 motion-reduce:transition-opacity",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "scroll-header-title", shown },
  });
}

export { ScrollHeader, ScrollHeaderTitle };
