"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { mergeProps } from "@base-ui/react/merge-props";
import type { BaseUIEvent } from "@base-ui/react/types";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { ChevronRightIcon, CheckIcon, SearchIcon, XIcon } from "@/components/ui/icons";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePending } from "@/hooks/use-pending";
import { PortalContainerContext, usePortalContainer } from "@/hooks/use-portal-container";
import { cn, cva, type VariantProps } from "@/lib/utils";

const DropdownMenuSlotContext = React.createContext("dropdown-menu");

type DropdownMenuProps<Payload = unknown> = MenuPrimitive.Root.Props<Payload>;

function DropdownMenu<Payload>({ ...props }: DropdownMenuProps<Payload>) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuFilterProvider({
  locale = "en-US",
  ...props
}: MenuPrimitive.FilterProvider.Props) {
  return <MenuPrimitive.FilterProvider locale={locale} {...props} />;
}

type DropdownMenuTriggerProps<Payload = unknown> = MenuPrimitive.Trigger.Props<Payload>;

function DropdownMenuTrigger<Payload>({ ...props }: DropdownMenuTriggerProps<Payload>) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

const listClassName =
  "flex flex-col p-0.5 text-sm leading-5 tabular-nums select-none has-data-[slot=dropdown-menu-viewport]:p-0 [&:has([role^=menuitem]>svg:first-child:not([data-slot$=-caret]),[role^=menuitem]>[data-slot$=-indicator]+svg)_[role^=menuitem]:not(:has(>svg:first-child:not([data-slot$=-caret]),>[data-slot$=-indicator]+svg))]:ps-8";

function containsList(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      (child.type === DropdownMenuList ||
        (child.type === React.Fragment && containsList(child.props.children))),
  );
}

function DropdownMenuContent({
  container,
  keepMounted,
  anchor,
  positionMethod,
  side,
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  collisionBoundary,
  collisionPadding,
  collisionAvoidance,
  sticky,
  arrowPadding,
  disableAnchorTracking,
  className,
  children,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Portal.Props, "container" | "keepMounted"> &
  Pick<
    MenuPrimitive.Positioner.Props,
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
  const slot =
    "data-slot" in props && typeof props["data-slot"] === "string"
      ? props["data-slot"]
      : "dropdown-menu-content";
  const prefix = slot.replace(/-(sub-)?content$/, "");

  const { container: portalContainer } = usePortalContainer(container);

  return (
    <PortalContainerContext.Provider value={portalContainer}>
      <MenuPrimitive.Portal
        data-slot={`${prefix}-portal`}
        container={portalContainer}
        keepMounted={keepMounted}
      >
        <MenuPrimitive.Positioner
          className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-none duration-move ease-out-quint outline-none motion-safe:not-data-instant:has-data-[slot=dropdown-menu-viewport]:transition-[top,left,right,bottom]"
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
        >
          <MenuPrimitive.Popup
            data-slot="dropdown-menu-content"
            className={cn(
              "z-50 flex h-(--popup-height,auto) max-h-(--available-height) w-(--popup-width,auto) min-w-40 origin-(--transform-origin) flex-col overflow-hidden rounded-md material-floating text-fg antialiased transition-[opacity,width,scale,height] duration-[var(--transition-duration-popup-in),var(--transition-duration-move)] ease-[var(--ease-out),var(--ease-out-quint)] outline-none data-ending-style:opacity-0 data-ending-style:duration-popup-out data-ending-style:ease-in data-instant:transition-none data-starting-style:opacity-0 motion-safe:data-ending-style:scale-96 motion-safe:data-starting-style:scale-96 motion-reduce:transition-opacity forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid has-data-[slot=dropdown-menu-clear]:[&_[data-slot$=-separator]]:hidden",
              className,
            )}
            {...props}
          >
            <DropdownMenuSlotContext.Provider value={prefix}>
              {containsList(children) ? (
                children
              ) : (
                <ScrollArea viewportProps={{ tabIndex: -1 }}>
                  <div data-slot={`${prefix}-list`} className={listClassName}>
                    {children}
                  </div>
                </ScrollArea>
              )}
            </DropdownMenuSlotContext.Provider>
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </PortalContainerContext.Provider>
  );
}

function DropdownMenuInput({
  className,
  placeholder,
  "aria-label": ariaLabel = placeholder ?? "Search",
  clearLabel = "Clear",
  ...props
}: Omit<MenuPrimitive.Input.Props, "className"> & {
  className?: string;
  /**
   * Labels the button that clears the input for screen readers.
   * @default "Clear"
   */
  clearLabel?: string;
}) {
  return (
    <div data-slot="dropdown-menu-input" className={cn("shrink-0 p-0.5", className)}>
      <InputGroup
        size="lg"
        className="rounded-sm [--input-group-radius:var(--radius-sm)] has-[[data-slot=input-group-control]:not([data-highlighted])]:outline-transparent!"
      >
        <InputGroupAddon className="ps-2">
          <SearchIcon />
        </InputGroupAddon>
        <MenuPrimitive.Input
          render={<InputGroupInput />}
          placeholder={placeholder}
          aria-label={ariaLabel}
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
          data-form-type="other"
          {...props}
        />
        <InputGroupAddon align="inline-end">
          <MenuPrimitive.Clear
            data-slot="dropdown-menu-clear"
            render={<InputGroupButton variant="ghost" size="icon-xs" />}
            aria-label={clearLabel}
          >
            <XIcon />
          </MenuPrimitive.Clear>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

function DropdownMenuList({ className, ...props }: MenuPrimitive.List.Props) {
  const prefix = React.useContext(DropdownMenuSlotContext);

  return (
    <ScrollArea data-slot={`${prefix}-list-wrapper`} viewportProps={{ tabIndex: -1 }}>
      <MenuPrimitive.List
        data-slot={`${prefix}-list`}
        className={cn(listClassName, "outline-none", className)}
        {...props}
      />
    </ScrollArea>
  );
}

function DropdownMenuEmpty({ className, ...props }: MenuPrimitive.Empty.Props) {
  return (
    <MenuPrimitive.Empty
      data-slot="dropdown-menu-empty"
      className={cn(
        "shrink-0 text-center text-sm text-fg-muted not-empty:px-3 not-empty:py-4",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuViewport({ className, ...props }: MenuPrimitive.Viewport.Props) {
  return (
    <MenuPrimitive.Viewport
      data-slot="dropdown-menu-viewport"
      className={cn(
        "relative overflow-x-clip *:flex *:flex-col *:p-0.5 *:transition-[opacity,translate] *:duration-[100ms,var(--transition-duration-move)] *:ease-[var(--ease-out),var(--ease-out-quint)] *:data-ending-style:opacity-0 data-instant:*:transition-none *:data-starting-style:opacity-0 data-transitioning:*:w-(--popup-width) motion-safe:data-[activation-direction~=left]:*:data-ending-style:translate-x-3 motion-safe:data-[activation-direction~=left]:*:data-starting-style:-translate-x-3 motion-safe:data-[activation-direction~=right]:*:data-ending-style:-translate-x-3 motion-safe:data-[activation-direction~=right]:*:data-starting-style:translate-x-3 motion-reduce:*:transition-opacity",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn(
        "block min-h-7 shrink-0 px-2 py-1.5 text-2xs leading-4 font-medium text-fg-faint",
        className,
      )}
      {...props}
    />
  );
}

const itemClassName =
  "relative flex min-h-7 shrink-0 cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-fg outline-none data-highlighted:bg-hover data-highlighted:inset-ring-[0.5px] data-highlighted:inset-ring-line-subtle data-disabled:cursor-not-allowed forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] data-disabled:opacity-50 wrap-anywhere [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-fg-muted [&_svg:not([class*='size-'])]:size-4";

const dropdownMenuItemVariants = cva({
  base: [
    "group/dropdown-menu-item",
    itemClassName,
    "data-pending:cursor-not-allowed data-pending:opacity-50 data-pending:[&_[data-show=idle]]:hidden not-data-pending:[&_[data-show=pending]]:hidden",
  ],
  variants: {
    variant: {
      default: null,
      destructive: "text-danger-text [&_svg]:text-danger-text",
    },
  },
});

function DropdownMenuItem({
  className,
  variant = "default",
  closeOnClick = true,
  onClick,
  pendingAnnouncement = "Loading",
  ...props
}: Omit<MenuPrimitive.Item.Props, "onClick"> & {
  /**
   * `destructive` colors the item for an action that deletes or can't be undone.
   * @default "default"
   */
  variant?: VariantProps<typeof dropdownMenuItemVariants>["variant"];
  /** Called when the item is pressed. Return a promise to keep the item pending until it settles. While it's pending, the item sets `data-pending`, `aria-busy` and `aria-disabled`, ignores presses, and keeps the menu open. Once the promise resolves, the menu closes, unless `closeOnClick` is `false` or the menu was already closed. */
  onClick?: (event: BaseUIEvent<React.MouseEvent<HTMLDivElement>>) => unknown;
  /**
   * What screen readers announce when the promise from `onClick` hasn't settled after a second. Pass an empty string to announce nothing.
   * @default "Loading"
   */
  pendingAnnouncement?: string;
}) {
  const { pending, getPending, track } = usePending({ announcement: pendingAnnouncement });
  const closing = React.useRef(false);

  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      closeOnClick={closeOnClick}
      onClick={(event) => {
        if (closing.current) return;
        if (getPending()) {
          event.preventBaseUIHandler();
          return;
        }
        const settled = track(onClick?.(event), event.currentTarget);
        if (!settled || event.baseUIHandlerPrevented) return;
        event.preventBaseUIHandler();
        if (!closeOnClick) return;
        const item = event.currentTarget;
        void settled.then(() => {
          if (!item.isConnected || item.closest("[data-closed]")) return;
          closing.current = true;
          try {
            item.click();
          } finally {
            closing.current = false;
          }
        });
      }}
      className={dropdownMenuItemVariants({ variant, className })}
      {...props}
      {...(pending && { "data-pending": "", "aria-busy": true, "aria-disabled": true })}
    />
  );
}

function DropdownMenuLinkItem({ className, ...props }: MenuPrimitive.LinkItem.Props) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="dropdown-menu-link-item"
      className={dropdownMenuItemVariants({ variant: "default", className })}
      {...props}
    />
  );
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props) {
  const prefix = React.useContext(DropdownMenuSlotContext);

  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(
        itemClassName,
        "data-popup-open:bg-hover data-popup-open:inset-ring-[0.5px] data-popup-open:inset-ring-line-subtle forced-colors:data-popup-open:bg-[Highlight] forced-colors:data-popup-open:text-[HighlightText]",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon
        data-slot={`${prefix}-sub-trigger-caret`}
        className="ms-auto text-fg-dim! rtl:rotate-180"
      />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function stacked(side: string) {
  return side === "top" || side === "bottom";
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = ({ side }) => (stacked(side) ? 0 : -2),
  sideOffset = ({ side }) => (stacked(side) ? 4 : 2),
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: MenuPrimitive.CheckboxItem.Props) {
  const prefix = React.useContext(DropdownMenuSlotContext);

  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(itemClassName, "pe-8", className)}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute end-2 flex size-4 items-center justify-center"
        data-slot={`${prefix}-checkbox-item-indicator`}
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon className="size-3.5" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
  const prefix = React.useContext(DropdownMenuSlotContext);

  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(itemClassName, "pe-8", className)}
      {...props}
    >
      <span
        className="pointer-events-none absolute end-2 flex size-4 items-center justify-center"
        data-slot={`${prefix}-radio-item-indicator`}
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon className="size-3.5" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-0.5 my-0.5 h-px shrink-0 bg-line-subtle", className)}
      {...props}
    />
  );
}

function DropdownMenuShortcut({ className, render, ...props }: useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(
          "ms-auto inline-flex shrink-0 items-center text-2xs leading-none font-medium whitespace-nowrap text-fg-faint",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "dropdown-menu-shortcut" },
  });
}

const createDropdownMenuHandle = MenuPrimitive.createHandle;

type DropdownMenuHandle<Payload = unknown> = MenuPrimitive.Handle<Payload>;

type DropdownMenuActions = MenuPrimitive.Root.Actions;

const useDropdownMenuFilter = MenuPrimitive.useFilter;

export {
  DropdownMenu,
  DropdownMenuFilterProvider,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuInput,
  DropdownMenuEmpty,
  DropdownMenuList,
  DropdownMenuViewport,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  createDropdownMenuHandle,
  useDropdownMenuFilter,
  type DropdownMenuProps,
  type DropdownMenuTriggerProps,
  type DropdownMenuHandle,
  type DropdownMenuActions,
};
