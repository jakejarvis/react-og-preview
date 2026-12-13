"use client";

import { createChangeEventDetails } from "@base-ui/react/internals/createBaseUIEventDetails";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import * as React from "react";

import { CheckIcon, ChevronDownIcon, ChevronUpIcon, MinusIcon } from "@/components/ui/icons";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PortalContainerContext, usePortalContainer } from "@/hooks/use-portal-container";
import { cn, cva, type VariantProps } from "@/lib/utils";

type SelectEntry = { value: unknown; disabled: boolean; group: string | null };

type SelectContextValue = {
  labels: React.ReactNode[];
  labelOf: (value: unknown) => React.ReactNode;
  setValue: (value: unknown[], event: MouseEvent) => void;
  equal: (a: unknown, b: unknown) => boolean;
};

type SelectRegistry = ReturnType<typeof createSelectRegistry>;

const SelectContext = React.createContext<SelectContextValue | null>(null);
const SelectSelectionContext = React.createContext<unknown>(undefined);
const SelectRegistryContext = React.createContext<SelectRegistry | null>(null);
const SelectGroupContext = React.createContext<string | null>(null);

function wrapText(children: React.ReactNode, slot: string, className: string) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? (
      <span data-slot={slot} className={className}>
        {child}
      </span>
    ) : (
      child
    ),
  );
}

function itemEntries(
  items: SelectPrimitive.Root.Props<unknown>["items"],
): [unknown, React.ReactNode][] {
  if (!items) return [];
  if (!Array.isArray(items)) return Object.entries(items);
  return (
    items as ReadonlyArray<{
      label?: React.ReactNode;
      value?: unknown;
      items?: ReadonlyArray<{ label: React.ReactNode; value: unknown }>;
    }>
  ).flatMap((item) =>
    item.items
      ? item.items.map((child): [unknown, React.ReactNode] => [child.value, child.label])
      : [[item.value, item.label]],
  );
}

function createSelectRegistry() {
  const entries = new Set<SelectEntry>();
  const listeners = new Set<() => void>();
  let version = 0;
  const notify = () => {
    version += 1;
    for (const listener of listeners) listener();
  };
  return {
    register: (entry: SelectEntry) => {
      entries.add(entry);
      notify();
      return () => {
        entries.delete(entry);
        notify();
      };
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getVersion: () => version,
    entries: () => Array.from(entries),
  };
}

function subscribeToNothing() {
  return () => {};
}

function getNoVersion() {
  return 0;
}

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
  return undefined;
}

function isList<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value);
}

function sameValue<T>(
  a: T | readonly T[] | null | undefined,
  b: T | readonly T[] | null | undefined,
  equal: (a: T, b: T) => boolean,
): boolean {
  if (a == null || b == null) return a === b;
  if (isList(a) || isList(b)) {
    return (
      isList(a) &&
      isList(b) &&
      a.length === b.length &&
      a.every((item, index) => equal(item, b[index]))
    );
  }
  return a === b || equal(a, b);
}

function labelText(value: unknown) {
  return typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    typeof value === "bigint"
    ? String(value)
    : "";
}

function Select<Value, Multiple extends boolean | undefined = false>({
  value: valueProp,
  defaultValue,
  onValueChange,
  inputRef,
  ...props
}: SelectPrimitive.Root.Props<Value, Multiple>) {
  const { items, itemToStringLabel, isItemEqualToValue } = props;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Base UI's value type is conditional on `Multiple`, which TypeScript can't narrow
  const emptyValue = (props.multiple ? [] : null) as typeof defaultValue;
  const [uncontrolled, setUncontrolled] = React.useState(() => defaultValue ?? emptyValue);
  const value = valueProp === undefined ? uncontrolled : valueProp;
  const latest = React.useRef({ valueProp, onValueChange });
  React.useLayoutEffect(() => {
    latest.current = { valueProp, onValueChange };
  });
  const [registry] = React.useState(createSelectRegistry);

  const change = React.useCallback(
    (next: unknown, eventDetails: SelectPrimitive.Root.ChangeEventDetails) => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Base UI's value types are conditional on `Multiple`, which TypeScript can't narrow
      const nextValue = next as Parameters<NonNullable<typeof onValueChange>>[0];
      latest.current.onValueChange?.(nextValue, eventDetails);
      if (!eventDetails.isCanceled && latest.current.valueProp === undefined) {
        setUncontrolled(nextValue);
      }
    },
    [],
  );

  const formInputRef = React.useRef<HTMLInputElement>(null);
  const setFormInput = React.useCallback(
    (node: HTMLInputElement | null) => {
      formInputRef.current = node;
      return assignRef(inputRef, node);
    },
    [inputRef],
  );

  const onReset = React.useEffectEvent((event: Event) => {
    const next = defaultValue ?? emptyValue;
    const equal = (a: Value, b: Value) =>
      isItemEqualToValue ? isItemEqualToValue(a, b) : Object.is(a, b);
    if (sameValue<Value>(value, next, equal)) return;
    change(
      next,
      createChangeEventDetails("none", event) as SelectPrimitive.Root.ChangeEventDetails,
    );
  });

  React.useEffect(() => {
    const owner = formInputRef.current?.form;
    if (!owner) return undefined;
    const handleReset = (event: Event) => onReset(event);
    owner.addEventListener("reset", handleReset);
    return () => owner.removeEventListener("reset", handleReset);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [props.form]);

  const context = React.useMemo<SelectContextValue>(() => {
    const entries = itemEntries(items);
    const equal = (a: unknown, b: unknown) =>
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the context erases the generic `Value` that items and the value share
      isItemEqualToValue ? isItemEqualToValue(a as Value, b as Value) : Object.is(a, b);
    return {
      labels: entries.map(([, label]) => label),
      labelOf: (itemValue) =>
        entries.find(([key]) => equal(key, itemValue))?.[1] ??
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the context erases the generic `Value` that items and the value share
        (itemToStringLabel ? itemToStringLabel(itemValue as Value) : labelText(itemValue)),
      equal,
      setValue: (next, event) =>
        change(
          next,
          createChangeEventDetails("item-press", event) as SelectPrimitive.Root.ChangeEventDetails,
        ),
    };
  }, [items, itemToStringLabel, isItemEqualToValue, change]);

  return (
    <SelectRegistryContext.Provider value={registry}>
      <SelectContext.Provider value={context}>
        <SelectSelectionContext.Provider value={value}>
          <SelectPrimitive.Root
            value={value}
            onValueChange={change}
            inputRef={setFormInput}
            {...props}
          />
        </SelectSelectionContext.Provider>
      </SelectContext.Provider>
    </SelectRegistryContext.Provider>
  );
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  const id = React.useId();
  return (
    <SelectGroupContext.Provider value={id}>
      <SelectPrimitive.Group
        data-slot="select-group"
        className={cn("flex scroll-my-0.5 flex-col", className)}
        {...props}
      />
    </SelectGroupContext.Provider>
  );
}

function SelectValue({
  className,
  children,
  placeholder,
  maxLabels,
  getMoreLabel = (count) => `+${count} more`,
  locale = "en-US",
  ...props
}: SelectPrimitive.Value.Props & {
  /** With `multiple`, how many labels to show before summarizing the rest with `getMoreLabel`. */
  maxLabels?: number;
  /**
   * Returns the summary for the values past `maxLabels`, given how many there are, formatted for `locale`.
   * @default (count) => `+${count} more`
   */
  getMoreLabel?: (count: string) => React.ReactNode;
  /**
   * The BCP 47 language tag that formats the count `getMoreLabel` gets.
   * @default "en-US"
   */
  locale?: string;
}) {
  const context = React.useContext(SelectContext);
  const labels = context?.labels ?? [];
  const summary =
    maxLabels === undefined || children !== undefined || !context
      ? children
      : (value: unknown) => {
          if (!Array.isArray(value)) return value == null ? placeholder : context.labelOf(value);
          if (value.length === 0) return placeholder;
          const shown = value.slice(0, maxLabels).map((item) => context.labelOf(item));
          const rest = value.length - shown.length;
          return (
            <>
              <span data-slot="select-value-label" className="min-w-0 truncate">
                {shown.map((label, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && ", "}
                    {label}
                  </React.Fragment>
                ))}
              </span>
              {rest > 0 && (
                <span data-slot="select-value-more" className="shrink-0 text-fg-muted">
                  {getMoreLabel(new Intl.NumberFormat(locale).format(rest))}
                </span>
              )}
            </>
          );
        };
  const sizes =
    children === undefined ? [...labels, placeholder].filter((label) => label != null) : [];

  return (
    <span
      data-slot="select-value-sizer"
      className="grid min-w-0 flex-1 grid-cols-[minmax(0,max-content)] items-center"
    >
      {sizes.map((label, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 flex h-0 items-center gap-1.5 overflow-hidden whitespace-nowrap"
        >
          {label}
        </span>
      ))}
      <SelectPrimitive.Value
        data-slot="select-value"
        placeholder={placeholder}
        className={cn(
          "col-start-1 row-start-1 flex min-w-0 items-center gap-1.5 overflow-hidden text-start whitespace-nowrap",
          className,
        )}
        render={(valueProps) => (
          <span {...valueProps}>
            {wrapText(valueProps.children, "select-value-label", "min-w-0 truncate")}
          </span>
        )}
        {...props}
      >
        {summary}
      </SelectPrimitive.Value>
    </span>
  );
}

const selectTriggerVariants = cva({
  base: "group/select-trigger flex w-fit min-w-0 items-center justify-between gap-2 rounded-md tintable ps-2 text-start text-sm leading-4 font-normal whitespace-nowrap text-fg outline-1 -outline-offset-1 outline-transparent transition-[background,outline-color,box-shadow,--tint] duration-feedback ease-out hover:not-data-popup-open:not-data-disabled:not-data-readonly:not-aria-invalid:tint-hover focus-visible:not-aria-invalid:outline-ring aria-invalid:text-danger-text aria-invalid:outline-danger-text aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:-outline-offset-2 not-aria-invalid:data-placeholder:text-fg-faint data-popup-open:not-aria-invalid:tint-hover data-readonly:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      default:
        "bg-surface shadow-input focus-visible:not-aria-invalid:shadow-none aria-invalid:shadow-none",
      ghost: "bg-transparent focus-visible:outline-2 focus-visible:outline-offset-1",
    },
    size: {
      sm: "h-6 rounded-sm pe-1",
      default: "h-7 pe-1.5",
      lg: "h-8 pe-2",
    },
  },
});

function SelectTrigger({
  className,
  variant = "default",
  size = "default",
  placeholder,
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  /** `ghost` has no fill or border of its own, for a trigger inside a field or a toolbar, as in Prompt Input. */
  variant?: VariantProps<typeof selectTriggerVariants>["variant"];
  /** The height: `sm` 24px, `default` 28px, `lg` 32px. */
  size?: VariantProps<typeof selectTriggerVariants>["size"];
  /** Shown while nothing is selected, when the trigger renders its own `SelectValue`. */
  placeholder?: React.ReactNode;
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-variant={variant}
      data-size={size}
      className={selectTriggerVariants({ variant, size, className })}
      {...props}
    >
      {children ?? <SelectValue placeholder={placeholder} />}
      <SelectPrimitive.Icon
        data-slot="select-icon"
        className="pointer-events-none -me-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm p-0.5 text-fg-dim [&>svg]:transition-transform [&>svg]:duration-move [&>svg]:ease-out group-data-popup-open/select-trigger:[&>svg]:rotate-180 motion-reduce:[&>svg]:transition-none"
      >
        <ChevronDownIcon />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  container,
  anchor,
  positionMethod,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  collisionBoundary,
  collisionPadding,
  sticky,
  arrowPadding,
  collisionAvoidance,
  disableAnchorTracking,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<SelectPrimitive.Portal.Props, "container"> &
  Pick<
    SelectPrimitive.Positioner.Props,
    | "anchor"
    | "positionMethod"
    | "side"
    | "sideOffset"
    | "align"
    | "alignOffset"
    | "collisionBoundary"
    | "collisionPadding"
    | "sticky"
    | "arrowPadding"
    | "collisionAvoidance"
    | "disableAnchorTracking"
    | "alignItemWithTrigger"
  >) {
  const { container: portalContainer } = usePortalContainer(container);

  return (
    <PortalContainerContext.Provider value={portalContainer}>
      <SelectPrimitive.Portal data-slot="select-portal" container={portalContainer}>
        <SelectPrimitive.Positioner
          anchor={anchor}
          positionMethod={positionMethod}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
          sticky={sticky}
          arrowPadding={arrowPadding}
          collisionAvoidance={collisionAvoidance}
          disableAnchorTracking={disableAnchorTracking}
          alignItemWithTrigger={alignItemWithTrigger}
          data-slot="select-positioner"
          className="isolate z-50"
        >
          <SelectPrimitive.Popup
            data-slot="select-content"
            className={cn(
              "relative isolate z-50 w-max max-w-[min(23rem,var(--available-width))] min-w-[max(var(--anchor-width),10rem)] origin-(--transform-origin) overflow-hidden rounded-md material-floating text-fg antialiased transition-[opacity,scale] duration-popup-in ease-out outline-none has-[>[data-slot=select-scroll-up-button],>[data-slot=select-scroll-down-button]]:[--scroll-fade-size:2.5rem] data-ending-style:opacity-0 data-ending-style:duration-popup-out data-ending-style:ease-in data-starting-style:opacity-0 data-[side=none]:transition-none has-[>[data-slot=select-scroll-up-button],>[data-slot=select-scroll-down-button]]:**:data-[slot=scroll-area-scrollbar]:invisible motion-safe:data-ending-style:scale-96 motion-safe:data-starting-style:scale-96 motion-reduce:transition-opacity forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid",
              className,
            )}
            {...props}
          >
            <SelectScrollUpButton />
            <ScrollArea
              data-slot="select-scroll-area"
              className="max-h-[min(12rem,var(--available-height))] in-data-[side=none]:max-h-full"
              viewportProps={{
                tabIndex: -1,
                style: { overflowX: "hidden", overflowY: "auto" },
                render: <SelectPrimitive.List data-slot="select-list" />,
                className:
                  "relative flex flex-col p-0.5 text-sm leading-5 tabular-nums outline-none select-none",
              }}
            >
              {children}
            </ScrollArea>
            <SelectScrollDownButton />
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </PortalContainerContext.Provider>
  );
}

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "block min-h-7 shrink-0 px-2 py-1.5 text-2xs leading-4 font-medium text-fg-faint",
        className,
      )}
      {...props}
    />
  );
}

const itemClassName =
  "relative flex min-h-7 shrink-0 cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-fg outline-none data-highlighted:bg-hover data-highlighted:inset-ring-[0.5px] data-highlighted:inset-ring-line-subtle data-disabled:cursor-not-allowed data-disabled:opacity-50 forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-fg-muted [&_svg:not([class*='size-'])]:size-4 pe-8";

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  const register = React.useContext(SelectRegistryContext)?.register;
  const group = React.useContext(SelectGroupContext);
  const { value, disabled = false } = props;

  React.useLayoutEffect(
    () => register?.({ value, disabled, group }),
    [register, value, disabled, group],
  );

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(itemClassName, className)}
      {...props}
    >
      <SelectPrimitive.ItemText
        data-slot="select-item-text"
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        {wrapText(children, "select-item-label", "min-w-0 wrap-break-word")}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        data-slot="select-item-indicator"
        render={
          <span className="pointer-events-none absolute end-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="size-3.5" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

const selectAllValue = Symbol("select-all");

function SelectSelectAll({
  className,
  children = "Select all",
  onClick,
  ...props
}: Omit<SelectPrimitive.Item.Props, "value">) {
  const context = React.useContext(SelectContext);
  const registry = React.useContext(SelectRegistryContext);
  const value = React.useContext(SelectSelectionContext);
  const group = React.useContext(SelectGroupContext);
  React.useSyncExternalStore(
    registry?.subscribe ?? subscribeToNothing,
    registry?.getVersion ?? getNoVersion,
    registry?.getVersion ?? getNoVersion,
  );

  const current = Array.isArray(value) ? (value as unknown[]) : [];
  const scope = (registry?.entries() ?? []).filter(
    (entry) => !entry.disabled && (group === null || entry.group === group),
  );
  const isSelected = (item: unknown) => current.some((entry) => context?.equal(item, entry));
  const selected = scope.filter((entry) => isSelected(entry.value)).length;
  const all = scope.length > 0 && selected === scope.length;
  const some = selected > 0 && !all;

  return (
    <SelectPrimitive.Item
      data-slot="select-select-all"
      value={selectAllValue}
      aria-selected={all}
      aria-checked={all ? true : some ? "mixed" : false}
      data-checked={all ? "" : undefined}
      data-indeterminate={some ? "" : undefined}
      className={cn(itemClassName, className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.baseUIHandlerPrevented || !context) return;
        event.preventBaseUIHandler();
        const values = scope.map((entry) => entry.value);
        const next = all
          ? current.filter((entry) => !values.some((item) => context.equal(item, entry)))
          : [...current, ...values.filter((item) => !isSelected(item))];
        context.setValue(next, event.nativeEvent);
      }}
      {...props}
    >
      <span data-slot="select-item-text" className="flex min-w-0 flex-1 items-center gap-2">
        {wrapText(children, "select-item-label", "min-w-0 wrap-break-word")}
      </span>
      <span
        data-slot="select-item-indicator"
        className="pointer-events-none absolute end-2 flex size-4 items-center justify-center [[data-slot=select-select-all]:not([data-checked],[data-indeterminate])>&]:hidden"
      >
        <CheckIcon
          className="size-3.5 [[data-slot=select-select-all]:not([data-checked])_&]:hidden"
          strokeWidth={1.5}
        />
        <MinusIcon
          className="size-3.5 [[data-slot=select-select-all]:not([data-indeterminate])_&]:hidden"
          strokeWidth={1.5}
        />
      </span>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("-mx-0.5 my-0.5 h-px shrink-0 bg-line-subtle", className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({ className, ...props }: SelectPrimitive.ScrollUpArrow.Props) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex h-5 w-full cursor-default items-center justify-center text-fg-dim [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({ className, ...props }: SelectPrimitive.ScrollDownArrow.Props) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex h-5 w-full cursor-default items-center justify-center text-fg-dim [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSelectAll,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
