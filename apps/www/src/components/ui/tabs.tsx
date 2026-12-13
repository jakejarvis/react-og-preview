"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import * as React from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cva, type VariantProps } from "@/lib/utils";

const tabsVariants = cva({
  base: "group/tabs gap-2 *:data-[slot=tabs-list-wrapper]:shrink-0",
  variants: {
    animated: {
      true: "grid",
      false: "flex",
    },
    orientation: {
      horizontal: null,
      vertical: null,
    },
  },
  compoundVariants: [
    {
      animated: true,
      orientation: "horizontal",
      class:
        "grid-cols-[minmax(0,1fr)] *:data-[slot=tabs-content]:col-start-1 *:data-[slot=tabs-content]:row-start-2",
    },
    {
      animated: true,
      orientation: "vertical",
      class:
        "grid-cols-[auto_minmax(0,1fr)] *:data-[slot=tabs-content]:col-start-2 *:data-[slot=tabs-content]:row-start-1",
    },
    { animated: false, orientation: "horizontal", class: "flex-col" },
  ],
});

const TabsContext = React.createContext<Required<VariantProps<typeof tabsVariants>>>({
  animated: false,
  orientation: "horizontal",
});

function Tabs({
  className,
  orientation = "horizontal",
  animated = false,
  ...props
}: TabsPrimitive.Root.Props & {
  /** Fades and slides the panels as they change, toward the side of the tab that activates. The panels share one spot in a grid, so the outgoing panel can fade out over the incoming one. */
  animated?: boolean;
}) {
  const context = React.useMemo(() => ({ animated, orientation }), [animated, orientation]);

  return (
    <TabsContext value={context}>
      <TabsPrimitive.Root
        data-slot="tabs"
        orientation={orientation}
        className={tabsVariants({ animated, orientation, className })}
        {...props}
      />
    </TabsContext>
  );
}

function revealOffset(
  start: number,
  end: number,
  viewStart: number,
  viewEnd: number,
  padding: string,
) {
  const gap = parseFloat(padding) || 0;
  if (start < viewStart + gap) return start - viewStart - gap;
  if (end > viewEnd - gap) return Math.min(end - viewEnd + gap, start - viewStart - gap);
  return 0;
}

function scaleOf(rendered: number, layout: number) {
  const ratio = layout ? rendered / layout : 1;
  return Math.abs(ratio - 1) < 0.01 || ratio === 0 ? 1 : ratio;
}

function revealTab(viewport: HTMLElement, tab: HTMLElement, behavior: ScrollBehavior) {
  const style = getComputedStyle(viewport);
  const view = viewport.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  const scaleX = scaleOf(view.width, viewport.offsetWidth);
  const scaleY = scaleOf(view.height, viewport.offsetHeight);
  const left = revealOffset(
    (item.left - view.left) / scaleX,
    (item.right - view.left) / scaleX,
    0,
    view.width / scaleX,
    style.scrollPaddingLeft,
  );
  const top = revealOffset(
    (item.top - view.top) / scaleY,
    (item.bottom - view.top) / scaleY,
    0,
    view.height / scaleY,
    style.scrollPaddingTop,
  );
  if (left !== 0 || top !== 0) viewport.scrollBy({ left, top, behavior });
}

const tabsListVariants = cva({
  base: "group/tabs-list relative z-0 flex shrink-0 select-none",
  variants: {
    variant: {
      default: "w-fit gap-1 p-1",
      line: "w-max min-w-full",
    },
    orientation: {
      horizontal: null,
      vertical: "flex-col items-stretch",
    },
  },
  compoundVariants: [
    { variant: "default", orientation: "horizontal", class: "items-center" },
    { variant: "line", orientation: "horizontal", class: "h-9 items-stretch gap-4" },
    { variant: "line", orientation: "vertical", class: "gap-0.5 py-0.5 pe-2.5" },
  ],
});

const TabsListContext = React.createContext<Required<VariantProps<typeof tabsTriggerVariants>>>({
  variant: "default",
  size: "default",
  orientation: "horizontal",
});

const tabsListWrapperVariants = cva({
  variants: {
    variant: {
      default: "-m-1",
      line: "[--tabs-line-x:-0.5px] rtl:[--tabs-line-x:0.5px]",
    },
    orientation: {
      horizontal: null,
      vertical: "w-fit",
    },
  },
  compoundVariants: [
    { variant: "default", orientation: "horizontal", class: "w-[calc(100%+--spacing(2))]" },
    { variant: "default", orientation: "vertical", class: "max-w-[calc(100%+--spacing(2))]" },
    {
      variant: "line",
      orientation: "horizontal",
      class: "w-full shadow-[inset_0_-0.5px_0_var(--line-strong)]",
    },
    {
      variant: "line",
      orientation: "vertical",
      class: "shadow-[inset_var(--tabs-line-x)_0_0_var(--line-strong)]",
    },
  ],
});

const tabsIndicatorVariants = cva({
  base: "pointer-events-none absolute transition-[translate,width,height] duration-slide motion-reduce:transition-none",
  variants: {
    variant: {
      default:
        "top-0 left-0 -z-10 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-(--tabs-radius,var(--radius-md)) border-[0.5px] border-line-subtle bg-fill ease-out-quint",
      line: "z-[1] bg-fg ease-in-out-quart forced-colors:bg-[Highlight]",
    },
    size: {
      sm: null,
      default: null,
    },
    orientation: {
      horizontal: null,
      vertical: null,
    },
  },
  compoundVariants: [
    { variant: "default", size: "sm", class: "rounded-(--tabs-radius,var(--radius-sm))" },
    {
      variant: "line",
      orientation: "horizontal",
      class: "bottom-0 left-0 h-px w-(--active-tab-width) translate-x-(--active-tab-left)",
    },
    {
      variant: "line",
      orientation: "vertical",
      class: "end-0 top-0 h-(--active-tab-height) w-px translate-y-(--active-tab-top)",
    },
  ],
});

const tabsTriggerVariants = cva({
  base: [
    "relative inline-flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap transition-colors duration-feedback ease-out focus-visible:outline-2 focus-visible:outline-ring data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-fg-dim hover:not-data-disabled:[&_svg]:text-fg-muted data-active:[&_svg]:text-fg-muted [&_svg:not([class*='size-'])]:size-4",
    "hover:not-data-disabled:text-fg data-active:text-fg",
    "before:absolute before:inset-0 before:-z-20 before:rounded-[inherit] before:transition-colors before:duration-feedback before:ease-out",
  ],
  variants: {
    variant: {
      default: [
        "h-7 rounded-(--tabs-radius,var(--radius-md)) px-2.5 font-normal text-fg-muted hover:not-data-disabled:before:bg-hover focus-visible:outline-offset-1",
        "group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:bg-fill group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:inset-ring-[0.5px] group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:inset-ring-line-subtle",
        "forced-colors:data-active:bg-[Highlight]! forced-colors:data-active:text-[HighlightText]! forced-colors:data-active:[&_svg]:text-[HighlightText]",
      ],
      line: [
        "rounded-sm px-1 font-medium text-fg-faint focus-visible:-outline-offset-2",
        "group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:absolute group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:bg-fg group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:content-['']",
        "forced-colors:data-active:after:bg-[Highlight]!",
      ],
    },
    size: {
      sm: null,
      default: null,
    },
    orientation: {
      horizontal: "justify-center",
      vertical: "justify-start",
    },
  },
  compoundVariants: [
    { variant: "default", size: "sm", class: "h-6 rounded-(--tabs-radius,var(--radius-sm)) px-2" },
    {
      variant: "line",
      orientation: "horizontal",
      class:
        "group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:inset-x-0 group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:bottom-0 group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:h-px",
    },
    {
      variant: "line",
      orientation: "vertical",
      class:
        "h-7 group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:inset-y-0 group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:-end-2.5 group-has-[>[data-slot=tabs-indicator][hidden]]/tabs-list:data-active:after:w-px",
    },
  ],
});

function TabsList({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: TabsPrimitive.List.Props &
  Pick<VariantProps<typeof tabsListVariants>, "variant"> & {
    /** The height of the tabs in the `default` variant: `sm` 24px or `default` 28px. */
    size?: VariantProps<typeof tabsTriggerVariants>["size"];
  }) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const { orientation } = React.use(TabsContext);
  const context = React.useMemo(
    () => ({ variant, size, orientation }),
    [variant, size, orientation],
  );

  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    let revealed = false;
    const reveal = () => {
      const tab = viewport.querySelector<HTMLElement>("[data-slot=tabs-trigger][data-active]");
      if (!tab) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      revealTab(viewport, tab, revealed && !reducedMotion ? "smooth" : "auto");
      revealed = true;
    };
    reveal();
    const observer = new MutationObserver(reveal);
    observer.observe(viewport, { subtree: true, attributeFilter: ["data-active"] });
    return () => observer.disconnect();
  }, []);

  const list = (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={tabsListVariants({ variant, orientation, className })}
      {...props}
    >
      <TabsListContext value={context}>{children}</TabsListContext>
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={tabsIndicatorVariants({ variant, size, orientation })}
      />
    </TabsPrimitive.List>
  );

  return (
    <ScrollArea
      data-slot="tabs-list-wrapper"
      className={tabsListWrapperVariants({ variant, orientation })}
      viewportProps={{
        tabIndex: -1,
        ref: viewportRef,
      }}
    >
      {list}
    </ScrollArea>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  const { variant, size, orientation } = React.use(TabsListContext);
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={tabsTriggerVariants({ variant, size, orientation, className })}
      {...props}
    />
  );
}

const tabsContentVariants = cva({
  base: "flex-1 rounded-md text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&[hidden]]:hidden",
  variants: {
    animated: {
      true: "min-w-0 transition-[opacity,translate] duration-[150ms,250ms] ease-[var(--ease-out),var(--ease-out-quint)] data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:data-[activation-direction=down]:-translate-y-2 motion-safe:data-starting-style:data-[activation-direction=down]:translate-y-2 motion-safe:data-ending-style:data-[activation-direction=left]:translate-x-3 motion-safe:data-starting-style:data-[activation-direction=left]:-translate-x-3 motion-safe:data-ending-style:data-[activation-direction=right]:-translate-x-3 motion-safe:data-starting-style:data-[activation-direction=right]:translate-x-3 motion-safe:data-ending-style:data-[activation-direction=up]:translate-y-2 motion-safe:data-starting-style:data-[activation-direction=up]:-translate-y-2 motion-reduce:transition-opacity",
      false: "data-ending-style:hidden",
    },
  },
});

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  const { animated } = React.use(TabsContext);

  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={tabsContentVariants({ animated, className })}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
