"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import * as React from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { ChevronDownIcon } from "@/components/ui/icons";
import { cn, cva } from "@/lib/utils";

const scrollAreaViewportVariants = cva({
  base: "size-full min-h-0 flex-1 [scrollbar-width:none] rounded-[inherit] outline-none data-has-overflow-x:overscroll-x-none data-has-overflow-y:overscroll-y-none [&::-webkit-scrollbar]:hidden",
  variants: {
    scrollFade: {
      true: "scroll-p-[var(--scroll-fade-size,1.5rem)] mask-t-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-y-start,0px)))] mask-r-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-x-end,0px)))] mask-b-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-y-end,0px)))] mask-l-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-x-start,0px)))] [&:dir(rtl)]:mask-r-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-x-start,0px)))] [&:dir(rtl)]:mask-l-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-x-end,0px)))]",
      false: null,
    },
  },
});

const scrollAreaContentVariants = cva({
  base: "min-w-0! rounded-[inherit]",
  variants: {
    gutter: {
      true: "data-has-overflow-y:pe-[var(--scrollbar-size,0.75rem)]",
      false: null,
    },
    horizontal: {
      true: null,
      false: null,
    },
  },
  compoundVariants: [
    {
      gutter: true,
      horizontal: true,
      class: "data-has-overflow-x:pb-[var(--scrollbar-size,0.75rem)]",
    },
  ],
});

const scrollAreaScrollbarVariants = cva({
  base: "pointer-events-none z-10 flex touch-none opacity-0 transition-opacity duration-move ease-out select-none data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100",
  variants: {
    orientation: {
      horizontal: "h-[var(--scrollbar-size,0.75rem)] flex-col",
      vertical: "w-[var(--scrollbar-size,0.75rem)]",
    },
  },
});

const scrollAreaThumbVariants = cva({
  base: "relative cursor-default after:absolute after:rounded-full after:bg-line-subtle after:backdrop-blur-xs after:transition-colors after:duration-feedback after:ease-out after:content-[''] hover:after:bg-line-strong active:after:bg-line-strong forced-colors:after:bg-[CanvasText]",
  variants: {
    orientation: {
      horizontal: "h-full after:inset-x-0 after:top-1/2 after:h-1 after:-translate-y-1/2",
      vertical: "w-full after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2",
    },
  },
});

const followers = new WeakMap<Element, { following: boolean; top: number }>();

const ScrollAreaOverlayContext = React.createContext<HTMLElement | null | undefined>(undefined);

function setRef<T>(ref: React.Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

function orientationOf(node: React.ReactNode) {
  return React.isValidElement<{ orientation?: string }>(node)
    ? (node.props.orientation ?? "vertical")
    : undefined;
}

function ScrollArea({
  className,
  children,
  scrollFade = true,
  stickToBottom = false,
  scrollbarGutter = false,
  hideScrollbars = false,
  viewportProps: { className: viewportClassName, ref: viewportRef, ...viewportProps } = {},
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  /** Fades the content out at any edge it can scroll past, and keeps focused content clear of the fade. Set `--scroll-fade-size` on the root to change the fade's size (1.5rem by default), or pass `false` to turn it off. */
  scrollFade?: boolean;
  /** Starts at the bottom and follows content added there, as a log or a chat does, while the view is at the bottom. When a user scrolls up, the scroll position stays put until they scroll back down. */
  stickToBottom?: boolean;
  /** Adds room beside the content for each scrollbar while its axis overflows, so the scrollbar doesn't cover the content. The room matches `--scrollbar-size`, which also sets the scrollbars' thickness (0.75rem by default). */
  scrollbarGutter?: boolean;
  /** Leaves out the scrollbars. The content still scrolls by wheel, touch and keyboard, and still fades at its edges. */
  hideScrollbars?: boolean;
  /** Props for the viewport, the element that scrolls. Pass `tabIndex: -1` to keep it out of the tab order when the content handles the keyboard itself, as a grid or a list of tabs does. */
  viewportProps?: Omit<ScrollAreaPrimitive.Viewport.Props, "children">;
}) {
  const viewport = React.useRef<HTMLDivElement | null>(null);
  const [overlay, setOverlay] = React.useState<HTMLDivElement | null>(null);
  const nodes = React.Children.toArray(children);
  const scrollbars = nodes.filter(
    (node) => React.isValidElement(node) && node.type === ScrollAreaScrollbar,
  );
  const overlays = nodes.filter(
    (node) => React.isValidElement(node) && node.type === ScrollAreaScrollToBottom,
  );
  const content = nodes.filter((node) => !scrollbars.includes(node) && !overlays.includes(node));

  React.useLayoutEffect(() => {
    const element = viewport.current;
    const inner = element?.querySelector("[data-slot=scroll-area-content]");
    if (!stickToBottom || !element || !inner) return undefined;
    const state = { following: true, top: 0 };
    followers.set(element, state);
    const follow = () => {
      if (state.following) element.scrollTop = element.scrollHeight;
      state.top = element.scrollTop;
    };
    const onScroll = () => {
      const gap = element.scrollHeight - element.scrollTop - element.clientHeight;
      if (gap <= 8) state.following = true;
      else if (element.scrollTop < state.top - 1) state.following = false;
      state.top = element.scrollTop;
    };
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(inner);
    observer.observe(element);
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", onScroll);
      followers.delete(element);
    };
  }, [stickToBottom]);
  const vertical = scrollbars.some((node) => orientationOf(node) === "vertical");
  const horizontal = scrollbars.some((node) => orientationOf(node) === "horizontal");

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn(
        "group/scroll-area relative flex min-h-0 min-w-0 flex-col overflow-hidden has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-2 has-[>[data-slot=scroll-area-viewport]:focus-visible]:-outline-offset-2 has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-ring",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        {...viewportProps}
        ref={(element: HTMLDivElement | null) => {
          viewport.current = element;
          setRef(viewportRef, element);
        }}
        data-slot="scroll-area-viewport"
        className={(state) =>
          scrollAreaViewportVariants({
            scrollFade,
            className:
              typeof viewportClassName === "function"
                ? viewportClassName(state)
                : viewportClassName,
          })
        }
      >
        <ScrollAreaPrimitive.Content
          data-slot="scroll-area-content"
          className={scrollAreaContentVariants({
            gutter: scrollbarGutter && !hideScrollbars,
            horizontal,
          })}
        >
          <ScrollAreaOverlayContext.Provider value={overlay}>
            {content}
          </ScrollAreaOverlayContext.Provider>
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {!hideScrollbars && !vertical && <ScrollAreaScrollbar />}
      {!hideScrollbars && scrollbars}
      <div ref={setOverlay} data-slot="scroll-area-overlays" className="contents">
        <ScrollAreaOverlayContext.Provider value={undefined}>
          {overlays}
        </ScrollAreaOverlayContext.Provider>
      </div>
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollAreaScrollbar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={scrollAreaScrollbarVariants({ orientation, className })}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={scrollAreaThumbVariants({ orientation })}
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

function ScrollAreaScrollToBottom({
  className,
  children,
  onClick,
  "aria-label": ariaLabel = "Scroll to bottom",
  ...props
}: React.ComponentProps<typeof Button>) {
  const overlay = React.useContext(ScrollAreaOverlayContext);
  const button = (
    <Button
      data-slot="scroll-area-scroll-to-bottom"
      size="icon-sm"
      aria-label={ariaLabel}
      className={cn(
        "invisible absolute bottom-2 left-1/2 z-10 -translate-x-1/2 rounded-full opacity-0 transition-[opacity,--tint,visibility] duration-[150ms,var(--transition-duration-feedback)]! ease-out [[data-overflow-y-end]>[data-slot=scroll-area-overlays]>&]:visible [[data-overflow-y-end]>[data-slot=scroll-area-overlays]>&]:opacity-100",
        className,
      )}
      onClick={(event) => {
        const result = onClick?.(event);
        const element = event.currentTarget
          .closest("[data-slot=scroll-area-overlays]")
          ?.parentElement?.querySelector<HTMLElement>(":scope > [data-slot=scroll-area-viewport]");
        if (!event.defaultPrevented && element) {
          if (event.currentTarget.contains(document.activeElement)) {
            element.focus({ preventScroll: true });
          }
          const follower = followers.get(element);
          if (follower) follower.following = true;
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          element.scrollTo({ top: element.scrollHeight, behavior: reduce ? "auto" : "smooth" });
        }
        return result;
      }}
      {...props}
    >
      {children ?? <ChevronDownIcon />}
    </Button>
  );

  if (overlay === undefined) return button;
  return overlay && createPortal(button, overlay);
}

export { ScrollArea, ScrollAreaScrollbar, ScrollAreaScrollToBottom };
