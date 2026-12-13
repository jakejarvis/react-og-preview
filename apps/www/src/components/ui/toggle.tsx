"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import * as React from "react";

import { useField, useFieldLabels } from "@/hooks/use-field";
import { usePending } from "@/hooks/use-pending";
import { cva, type VariantProps } from "@/lib/utils";

const toggleVariants = cva({
  base: "group/toggle relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap text-fg tabular-nums transition-[--tint] duration-feedback ease-out hover:not-data-disabled:not-data-pending:not-data-pressed:tint-hover focus-visible:outline-2 focus-visible:outline-offset-[2.5px] focus-visible:outline-ring active:not-data-disabled:not-data-pending:tint-pressed data-pending:opacity-50 data-pressed:tint-pressed forced-colors:border forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText] data-disabled:opacity-50 data-pending:[&_[data-show=idle]]:hidden not-data-pending:[&_[data-show=pending]]:hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-fg-muted hover:not-data-disabled:not-data-pending:[&_svg:not([class*='text-'])]:text-current data-pressed:[&_svg:not([class*='text-'])]:text-current",
  variants: {
    size: {
      xs: "h-5 min-w-5 gap-1 rounded-sm px-1 text-xs has-data-[icon=inline-end]:pe-[2px] has-data-[icon=inline-start]:ps-[2px] [&_svg:not([class*='size-'])]:size-3 [:is([data-slot=button-group],[data-slot=toggle-group][data-spacing='0'])>&]:h-6 [:is([data-slot=button-group],[data-slot=toggle-group][data-spacing='0'])>&]:min-w-6 [:not([data-slot=button-group],[data-slot=toggle-group][data-spacing='0'])>&]:hit-area",
      sm: "h-6 min-w-6 rounded-sm px-[7px] has-data-[icon=inline-end]:pe-[5px] has-data-[icon=inline-start]:ps-[5px] [&_svg:not([class*='size-'])]:size-3.5",
      default:
        "h-7 min-w-7 px-[9px] has-data-[icon=inline-end]:pe-[7px] has-data-[icon=inline-start]:ps-[7px]",
      lg: "h-8 min-w-8 px-[13px] has-data-[icon=inline-end]:pe-[11px] has-data-[icon=inline-start]:ps-[11px]",
      "icon-xs":
        "size-5 rounded-sm [&_svg:not([class*='size-'])]:size-3.5 [:is([data-slot=button-group],[data-slot=toggle-group][data-spacing='0'])>&]:size-6 [:not([data-slot=button-group],[data-slot=toggle-group][data-spacing='0'])>&]:hit-area",
      "icon-sm": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
      icon: "size-7",
      "icon-lg": "size-8",
    },
    variant: {
      default:
        "bg-button gloss [--raised-background:var(--gloss)_var(--button)] [--raised-divider:var(--line-strong)]",
      ghost: "tintable",
    },
    joined: {
      true: null,
      false: null,
    },
  },
  compoundVariants: [{ variant: "default", joined: false, class: "shadow-button" }],
});

const ToggleGroupContext = React.createContext<{
  size: NonNullable<VariantProps<typeof toggleVariants>["size"]>;
  joined: boolean;
  orientation: NonNullable<VariantProps<typeof toggleGroupVariants>["orientation"]>;
}>({
  size: "default",
  joined: false,
  orientation: "horizontal",
});

function Toggle({
  className,
  size = "default",
  variant = "default",
  onPressedChange,
  pendingAnnouncement = "Loading",
  ref,
  ...props
}: Omit<TogglePrimitive.Props, "onPressedChange"> &
  Pick<VariantProps<typeof toggleVariants>, "size"> & {
    /** `ghost` drops the fill, gloss and shadow, for a toggle that sits on another surface, such as a toolbar or a frame. */
    variant?: VariantProps<typeof toggleVariants>["variant"];
    /** Called when the toggle is pressed. Return a promise to keep the toggle pending until it settles. While it's pending, the toggle sets `data-pending`, `aria-busy` and `aria-disabled`, looks disabled and ignores presses. Calling `eventDetails.cancel()` keeps the toggle as it is. */
    onPressedChange?: (
      pressed: boolean,
      eventDetails: TogglePrimitive.ChangeEventDetails,
    ) => unknown;
    /**
     * What screen readers announce when the promise from `onPressedChange` hasn't settled after a second. Pass an empty string to announce nothing.
     * @default "Loading"
     */
    pendingAnnouncement?: string;
  }) {
  const { joined } = React.useContext(ToggleGroupContext);
  const rootRef = React.useRef<HTMLButtonElement>(null);
  const { pending, getPending, track } = usePending({ announcement: pendingAnnouncement });
  const setRoot = React.useCallback(
    (element: HTMLButtonElement | null) => {
      rootRef.current = element;
      if (typeof ref === "function") return ref(element);
      if (ref) ref.current = element;
      return undefined;
    },
    [ref],
  );

  return (
    <TogglePrimitive
      ref={setRoot}
      data-slot="toggle"
      data-raised={variant === "default" ? "default" : undefined}
      data-size={size}
      data-variant={variant}
      className={toggleVariants({ size, variant, joined, className })}
      {...props}
      onPressedChange={(pressed, eventDetails) => {
        if (getPending()) {
          eventDetails.cancel();
          return;
        }
        void track(onPressedChange?.(pressed, eventDetails), rootRef.current);
      }}
      {...(pending && { "data-pending": "", "aria-busy": true, "aria-disabled": true })}
    />
  );
}

type ToggleGroupChangeEventDetails = ToggleGroupPrimitive.ChangeEventDetails;

const toggleGroupVariants = cva({
  base: "group/toggle-group flex w-fit items-center gap-[--spacing(var(--gap))] rounded-md",
  variants: {
    orientation: {
      horizontal:
        "[--toggle-group-joint:0_calc(100%-0.5px)_0_0] rtl:[--toggle-group-joint:0_0_0_calc(100%-0.5px)]",
      vertical: "flex-col items-stretch [--toggle-group-joint:0_0_calc(100%-0.5px)_0]",
    },
    size: {
      xs: "rounded-sm",
      sm: "rounded-sm",
      default: null,
      lg: null,
      "icon-xs": "rounded-sm",
      "icon-sm": "rounded-sm",
      icon: null,
      "icon-lg": null,
    },
    joined: {
      true: "shadow-button",
      false: null,
    },
  },
});

function ToggleGroup({
  className,
  size = "default",
  spacing = 2,
  orientation = "horizontal",
  children,
  style,
  ...props
}: ToggleGroupPrimitive.Props &
  Pick<VariantProps<typeof toggleVariants>, "size"> & {
    /** The gap between items, in spacing units. `0` joins them into one control. */
    spacing?: number;
    /** The direction the items run in. It also sets which arrow keys move focus between them. */
    orientation?: VariantProps<typeof toggleGroupVariants>["orientation"];
  }) {
  const joined = spacing === 0;
  const context = React.useMemo(() => ({ size, joined, orientation }), [size, joined, orientation]);
  const { describedBy } = useField();
  const { labelledBy } = useFieldLabels(null, { enabled: !props["aria-label"] });

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      orientation={orientation}
      style={(state) => ({
        "--gap": spacing,
        ...(typeof style === "function" ? style(state) : style),
      })}
      className={toggleGroupVariants({ size, orientation, joined, className })}
      {...props}
    >
      <ToggleGroupContext.Provider value={context}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

const toggleGroupItemVariants = cva({
  base: "focus:z-10 focus-visible:outline-offset-1",
  variants: {
    joined: {
      true: "relative rounded-none not-first:before:absolute not-first:before:inset-(--toggle-group-joint) not-first:before:[background:linear-gradient(var(--raised-divider),var(--raised-divider)),var(--raised-background)]",
      false: null,
    },
    orientation: {
      horizontal: null,
      vertical: null,
    },
  },
  compoundVariants: [
    {
      joined: true,
      orientation: "horizontal",
      class:
        "first:rounded-s-[inherit] [&:not(:has(~[data-slot=toggle-group-item]))]:rounded-e-[inherit]",
    },
    {
      joined: true,
      orientation: "vertical",
      class:
        "first:rounded-t-[inherit] [&:not(:has(~[data-slot=toggle-group-item]))]:rounded-b-[inherit]",
    },
  ],
});

function ToggleGroupItem({
  className,
  children,
  size: sizeProp,
  ...props
}: React.ComponentProps<typeof Toggle>) {
  const context = React.useContext(ToggleGroupContext);
  const size = sizeProp ?? context.size;

  return (
    <Toggle
      data-slot="toggle-group-item"
      size={size}
      className={toggleGroupItemVariants({
        joined: context.joined,
        orientation: context.orientation,
        className,
      })}
      {...props}
    >
      {children}
    </Toggle>
  );
}

export { Toggle, ToggleGroup, ToggleGroupItem, type ToggleGroupChangeEventDetails };
