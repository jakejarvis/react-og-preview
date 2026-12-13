import * as React from "react";

type ScrollContainer = HTMLElement | Window;

type UseScrollContainerOptions = {
  /** The scroll container to use instead of looking for the nearest ancestor that scrolls. */
  root?: React.RefObject<HTMLElement | null> | HTMLElement | null;
};

type UseScrollContainerResult = {
  /** The element or window that scrolls the target, or `null` before the target mounts and while the page prerenders. */
  container: ScrollContainer | null;
};

function getScrollContainer(element: Element): ScrollContainer {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent === document.body || parent === document.documentElement) break;
    if (
      /(auto|scroll|overlay)/.test(getComputedStyle(parent).overflowY) &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent;
    }
  }
  return window;
}

function useScrollContainer(
  target: React.RefObject<Element | null>,
  { root }: UseScrollContainerOptions = {},
): UseScrollContainerResult {
  const container = React.useRef<ScrollContainer | null>(null);

  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const element = target.current;
      if (!element) return () => {};
      const fixed = root && "current" in root ? root.current : root;
      const update = () => {
        const next = fixed ?? getScrollContainer(element);
        if (next === container.current) return;
        container.current = next;
        onChange();
      };
      update();
      if (fixed) return () => {};
      let frame = 0;
      const onScroll = (event: Event) => {
        const source = event.target;
        if (source === container.current || frame) return;
        const ancestor =
          source instanceof Element && source !== element && source.contains(element);
        if (!ancestor && !(source === document && container.current !== window)) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      };
      document.addEventListener("scroll", onScroll, { capture: true, passive: true });
      return () => {
        document.removeEventListener("scroll", onScroll, { capture: true });
        cancelAnimationFrame(frame);
      };
    },
    [target, root],
  );

  const current = React.useSyncExternalStore(
    subscribe,
    () => container.current,
    () => null,
  );
  return { container: current };
}

export {
  useScrollContainer,
  getScrollContainer,
  type ScrollContainer,
  type UseScrollContainerOptions,
  type UseScrollContainerResult,
};
