import type { BaseUIEvent } from "@base-ui/react/types";
import * as React from "react";

type UsePendingOptions = {
  /**
   * What screen readers announce once an action has run for `delay`. Pass an empty string to announce
   * nothing.
   * @default "Loading"
   */
  announcement?: string;
  /**
   * How long an action runs, in milliseconds, before it's announced, so quick ones stay silent.
   * @default 1000
   */
  delay?: number;
};

type UsePendingResult = {
  /** Whether a tracked action is still running. */
  pending: boolean;
  /** Returns whether an action is running at the time it's called, to ignore presses before the next render. */
  getPending: () => boolean;
  /** Tracks what an action returned. A promise keeps the part pending until it settles, and `track` returns a promise that settles with it. For anything else, `track` returns `undefined`. */
  track: (result: unknown, element?: Element | null) => Promise<void> | undefined;
};

const regions = new WeakMap<Element, HTMLElement>();

function liveRegion(element: Element | null | undefined) {
  const container =
    element?.closest("[role=dialog],[role=alertdialog]") ?? element?.ownerDocument.body;
  if (!container) return undefined;
  let region = regions.get(container);
  if (!region?.isConnected) {
    region = container.ownerDocument.createElement("div");
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "true");
    region.setAttribute("data-slot", "pending-announcer");
    Object.assign(region.style, {
      position: "absolute",
      width: "1px",
      height: "1px",
      margin: "-1px",
      padding: "0",
      overflow: "hidden",
      clip: "rect(0 0 0 0)",
      whiteSpace: "nowrap",
      border: "0",
    });
    container.append(region);
    regions.set(container, region);
  }
  return region;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "then" in value &&
    typeof value.then === "function"
  );
}

function usePending({
  announcement = "Loading",
  delay = 1000,
}: UsePendingOptions = {}): UsePendingResult {
  const [pending, setPending] = React.useState(false);
  const running = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = React.useRef(0);
  const announcer = React.useRef<HTMLElement>(undefined);
  const latest = React.useRef({ announcement, delay });
  React.useLayoutEffect(() => {
    latest.current = { announcement, delay };
  });

  React.useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  const getPending = React.useCallback(() => running.current > 0, []);

  const track = React.useCallback((result: unknown, element?: Element | null) => {
    if (!isThenable(result)) return undefined;
    running.current += 1;
    setPending(true);
    const region = latest.current.announcement ? liveRegion(element) : undefined;
    if (announcer.current !== region && announcer.current) announcer.current.textContent = "";
    announcer.current = region;
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    if (region) {
      timer.current = setTimeout(() => {
        frame.current = requestAnimationFrame(() => {
          frame.current = requestAnimationFrame(() => {
            region.textContent = latest.current.announcement;
          });
        });
      }, latest.current.delay);
    }
    const done = () => {
      running.current -= 1;
      if (running.current > 0) return;
      clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
      if (announcer.current) announcer.current.textContent = "";
      setPending(false);
    };
    return Promise.resolve(result).then(done, (error: unknown) => {
      done();
      throw error;
    });
  }, []);

  return { pending, getPending, track };
}

type UsePendingButtonEvent = BaseUIEvent<React.MouseEvent<HTMLButtonElement>>;

type UsePendingButtonResult = UsePendingResult & {
  /** Runs the action, unless one is already running, and tracks what it returns. Pass it as the button's `onClick`. */
  onClick: (event: UsePendingButtonEvent) => void;
  /** Props to spread after the button's own. While the action runs, they disable the button but keep it focusable, and set `data-pending` and `aria-busy`. */
  pendingProps:
    | { disabled: true; focusableWhenDisabled: true; "data-pending": ""; "aria-busy": true }
    | undefined;
};

function usePendingButton(
  action: ((event: UsePendingButtonEvent) => unknown) | undefined,
  options?: UsePendingOptions,
): UsePendingButtonResult {
  const pendingState = usePending(options);
  const { pending, getPending, track } = pendingState;
  return {
    ...pendingState,
    onClick: (event) => {
      if (getPending()) {
        event.preventDefault();
        event.preventBaseUIHandler();
        return;
      }
      void track(action?.(event), event.currentTarget);
    },
    pendingProps: pending
      ? { disabled: true, focusableWhenDisabled: true, "data-pending": "", "aria-busy": true }
      : undefined,
  };
}

type HoldOpenEventDetails = { reason: string; cancel: () => void };

type UseHoldOpenWhilePendingResult<EventDetails extends HoldOpenEventDetails> = {
  /** A ref for the element that holds the overlay's content, such as its portal, where the hook looks for a pending part. */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Pass to the overlay's root. It cancels a close while a part inside the popup is pending, unless the close is imperative, and calls the given `onOpenChange` otherwise. */
  onOpenChange: (open: boolean, eventDetails: EventDetails) => void;
};

function useHoldOpenWhilePending<EventDetails extends HoldOpenEventDetails>(
  onOpenChange: ((open: boolean, eventDetails: EventDetails) => void) | undefined,
): UseHoldOpenWhilePendingResult<EventDetails> {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const handleOpenChange = (open: boolean, eventDetails: EventDetails) => {
    if (
      !open &&
      eventDetails.reason !== "imperative-action" &&
      containerRef.current?.querySelector("[data-pending]")
    ) {
      eventDetails.cancel();
      return;
    }
    onOpenChange?.(open, eventDetails);
  };

  return { containerRef, onOpenChange: handleOpenChange };
}

export {
  usePending,
  usePendingButton,
  useHoldOpenWhilePending,
  type UsePendingOptions,
  type UsePendingResult,
  type UsePendingButtonEvent,
  type UsePendingButtonResult,
  type UseHoldOpenWhilePendingResult,
};
