"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import * as React from "react";

import { PortalContainerContext, usePortalContainer } from "@/hooks/use-portal-container";
import { cn } from "@/lib/utils";

function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

const TooltipHandleContext = React.createContext<TooltipPrimitive.Handle<unknown> | null>(null);

type TooltipProps<Payload = unknown> = TooltipPrimitive.Root.Props<Payload>;

function Tooltip<Payload>({ handle, ...props }: TooltipProps<Payload>) {
  const [ownHandle] = React.useState(() => TooltipPrimitive.createHandle<Payload>());
  const tooltip = handle ?? ownHandle;
  return (
    <TooltipHandleContext.Provider value={tooltip}>
      <TooltipPrimitive.Root data-slot="tooltip" handle={tooltip} {...props} />
    </TooltipHandleContext.Provider>
  );
}

type TooltipTriggerProps<Payload = unknown> = TooltipPrimitive.Trigger.Props<Payload> & {
  /**
   * Opens the tooltip when the trigger is tapped on a touch screen, where hovering can't open
   * it. A second tap or a tap elsewhere closes it. Defaults to `true` on disabled triggers, since
   * tapping them does nothing else.
   */
  openOnTap?: boolean;
};

function TooltipTrigger<Payload>({
  openOnTap,
  handle,
  onPointerDownCapture,
  onPointerUp,
  onPointerCancel,
  onClick,
  ...props
}: TooltipTriggerProps<Payload>) {
  const contextHandle = React.useContext(TooltipHandleContext);
  const tooltip = handle ?? contextHandle;
  const tap = React.useRef<{ wasOpen: boolean } | null>(null);
  const openedByTap = React.useRef(false);

  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      handle={handle}
      onPointerDownCapture={(event) => {
        onPointerDownCapture?.(event);
        openedByTap.current = false;
        tap.current =
          event.pointerType === "touch"
            ? { wasOpen: event.currentTarget.hasAttribute("data-popup-open") }
            : null;
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        const trigger = event.currentTarget;
        const wasOpen = tap.current?.wasOpen;
        tap.current = null;
        if (
          wasOpen === undefined ||
          !tooltip ||
          trigger.hasAttribute("data-trigger-disabled") ||
          !(openOnTap ?? trigger.matches(":disabled, [aria-disabled='true'], [data-disabled]"))
        ) {
          return;
        }
        if (wasOpen) {
          tooltip.close();
        } else {
          tooltip.open(trigger.id);
          openedByTap.current = true;
        }
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        tap.current = null;
      }}
      onClick={(event) => {
        onClick?.(event);
        if (openedByTap.current) {
          openedByTap.current = false;
          event.preventBaseUIHandler();
        }
      }}
      {...props}
    />
  );
}

function TooltipContent({
  className,
  container,
  keepMounted,
  anchor,
  positionMethod,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionBoundary,
  collisionPadding,
  collisionAvoidance,
  sticky,
  arrowPadding,
  disableAnchorTracking,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Portal.Props, "container" | "keepMounted"> &
  Pick<
    TooltipPrimitive.Positioner.Props,
    | "anchor"
    | "positionMethod"
    | "side"
    | "sideOffset"
    | "align"
    | "alignOffset"
    | "collisionBoundary"
    | "collisionPadding"
    | "collisionAvoidance"
    | "sticky"
    | "arrowPadding"
    | "disableAnchorTracking"
  >) {
  const { container: portalContainer } = usePortalContainer(container);

  return (
    <PortalContainerContext.Provider value={portalContainer}>
      <TooltipPrimitive.Portal
        data-slot="tooltip-portal"
        container={portalContainer}
        keepMounted={keepMounted}
      >
        <TooltipPrimitive.Positioner
          anchor={anchor}
          positionMethod={positionMethod}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
          collisionAvoidance={collisionAvoidance}
          sticky={sticky}
          arrowPadding={arrowPadding}
          disableAnchorTracking={disableAnchorTracking}
          className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-none duration-move ease-out-quint data-anchor-hidden:invisible motion-safe:not-data-instant:has-data-[slot=tooltip-viewport]:transition-[top,left,right,bottom]"
        >
          <TooltipPrimitive.Popup
            data-slot="tooltip-content"
            className={cn(
              "z-50 inline-flex h-(--popup-height,auto) w-(--popup-width,auto) max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-sm material-floating px-1.5 py-[3px] text-2xs leading-4 font-medium text-fg tabular-nums antialiased transition-[opacity,width,scale,height] duration-[var(--transition-duration-popup-in),var(--transition-duration-move)] ease-[var(--ease-out),var(--ease-out-quint)] has-data-[slot=tooltip-viewport]:p-0 data-ending-style:opacity-0 data-ending-style:duration-popup-out data-ending-style:ease-in data-instant:transition-none data-starting-style:opacity-0 motion-safe:data-ending-style:scale-96 motion-safe:data-starting-style:scale-96 motion-reduce:transition-opacity forced-colors:outline-1 forced-colors:-outline-offset-1",
              className,
            )}
            {...props}
          />
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </PortalContainerContext.Provider>
  );
}

function TooltipViewport({ className, ...props }: TooltipPrimitive.Viewport.Props) {
  return (
    <TooltipPrimitive.Viewport
      data-slot="tooltip-viewport"
      className={cn(
        "relative size-full overflow-clip *:flex *:items-center *:gap-1.5 *:px-1.5 *:py-[3px] *:transition-[opacity,translate] *:duration-[100ms,var(--transition-duration-move)] *:ease-[var(--ease-out),var(--ease-out-quint)] *:data-ending-style:opacity-0 data-instant:*:transition-none *:data-starting-style:opacity-0 data-transitioning:*:w-(--popup-width) motion-safe:data-[activation-direction~=left]:*:data-ending-style:translate-x-2 motion-safe:data-[activation-direction~=left]:*:data-starting-style:-translate-x-2 motion-safe:data-[activation-direction~=right]:*:data-ending-style:-translate-x-2 motion-safe:data-[activation-direction~=right]:*:data-starting-style:translate-x-2 motion-reduce:*:transition-opacity",
        className,
      )}
      {...props}
    />
  );
}

const createTooltipHandle = TooltipPrimitive.createHandle;

type TooltipHandle<Payload = unknown> = TooltipPrimitive.Handle<Payload>;

type TooltipActions = TooltipPrimitive.Root.Actions;

export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipViewport,
  createTooltipHandle,
  type TooltipProps,
  type TooltipTriggerProps,
  type TooltipHandle,
  type TooltipActions,
};
