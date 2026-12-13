"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { XIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn, cva, type VariantProps } from "@/lib/utils";

type InputGroupContextValue = {
  describedBy: string | undefined;
  register: (id: string) => () => void;
};

const InputGroupContext = React.createContext<InputGroupContextValue | null>(null);

type InputGroupAddonAlign = NonNullable<VariantProps<typeof inputGroupAddonVariants>["align"]>;

const InputGroupAddonContext = React.createContext<InputGroupAddonAlign | undefined>(undefined);

function useInputGroupDescription(idProp: string | undefined) {
  const generated = React.useId();
  const id = idProp ?? generated;
  const register = React.useContext(InputGroupContext)?.register;
  React.useLayoutEffect(() => register?.(id), [register, id]);
  return id;
}

function useInputGroupDescribedBy(describedBy: string | undefined) {
  const own = React.useContext(InputGroupContext)?.describedBy;
  return [own, describedBy].filter(Boolean).join(" ") || undefined;
}

const inputGroupVariants = cva({
  base: "group/input-group relative flex h-7 w-full min-w-0 items-center rounded-md bg-surface tintable shadow-input outline-1 -outline-offset-1 outline-transparent transition-[background,outline-color,box-shadow,--tint] duration-feedback ease-out [--input-group-height:--spacing(7)] [--input-group-radius:var(--radius-md)] hover:not-has-[:is(input,textarea):focus]:not-has-[[data-slot=input-group-control]:disabled]:not-has-[[data-slot=input-group-control][readonly]]:not-has-aria-invalid:tint-hover has-aria-invalid:shadow-none has-aria-invalid:outline-danger-text has-[:is(input,textarea):focus]:not-has-aria-invalid:shadow-none has-[:is(input,textarea):focus]:not-has-aria-invalid:outline-ring has-aria-invalid:has-[:is(input,textarea):focus]:outline-2 has-aria-invalid:has-[:is(input,textarea):focus]:-outline-offset-2 has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-50 has-[>[data-align^=block]]:h-auto has-[>[data-align^=block]]:flex-col has-[>textarea]:h-auto forced-colors:outline-[CanvasText] forced-colors:has-[:is(input,textarea):focus]:not-has-aria-invalid:outline-[Highlight] hover:not-has-[:is(input,textarea):focus]:not-has-[[data-slot=input-group-control]:disabled]:not-has-[[data-slot=input-group-control][readonly]]:not-has-aria-invalid:[&>[data-slot=input-group-addon]]:bg-transparent has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pe-0 has-[>[data-align=inline-end]>[data-slot=input-group-text]]:[&>input]:pe-2 has-[>[data-align=inline-start]]:[&>input]:ps-0 has-[>[data-align=inline-start]>[data-slot=input-group-text]]:[&>input]:ps-2",
  variants: {
    size: {
      sm: "h-6 rounded-sm [--input-group-height:--spacing(6)] [--input-group-radius:var(--radius-sm)]",
      default: null,
      lg: "h-8 [--input-group-height:--spacing(8)]",
    },
  },
});

function InputGroup({
  className,
  size = "default",
  render,
  children,
  ...props
}: useRender.ComponentProps<"div"> & {
  /** The height, unless an addon sits above or below the control: `sm` 24px, `default` 28px, `lg` 32px. */
  size?: VariantProps<typeof inputGroupVariants>["size"];
}) {
  const [ids, setIds] = React.useState<string[]>([]);
  const register = React.useCallback((id: string) => {
    setIds((current) => [...current, id]);
    return () => setIds((current) => current.filter((item) => item !== id));
  }, []);
  const context = React.useMemo(
    () => ({ describedBy: ids.join(" ") || undefined, register }),
    [ids, register],
  );

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        role: "group",
        className: inputGroupVariants({ size, className }),
      },
      props,
      {
        children: (
          <InputGroupContext.Provider value={context}>
            <InputGroupAddonContext.Provider value={undefined}>
              {children}
            </InputGroupAddonContext.Provider>
          </InputGroupContext.Provider>
        ),
      },
    ),
    render,
    state: { slot: "input-group", size },
  });
}

const inputGroupAddonVariants = cva({
  base: "flex cursor-text items-center justify-center gap-1.5 text-sm leading-none font-normal text-fg-muted transition-[background-color] duration-feedback ease-out select-none group-has-[[data-slot=input-group-control]:disabled]/input-group:cursor-not-allowed group-has-[[data-slot=input-group-control][readonly]]/input-group:cursor-default [&>svg]:text-fg-dim [&>svg:not([class*='size-'])]:size-4",
  variants: {
    align: {
      "inline-start":
        "order-first self-stretch ps-2 pe-1.5 has-[>:first-child[data-slot=kbd][data-size=default],>:first-child[data-slot=kbd-group]>[data-size=default]]:ps-[calc((var(--input-group-height)-18px)/2)] has-[>:first-child[data-slot=kbd][data-size=sm],>:first-child[data-slot=kbd-group]>[data-size=sm]]:ps-[calc((var(--input-group-height)-14px)/2)] has-[>[data-slot=input-group-text]]:rounded-s-[inherit] has-[>[data-slot=input-group-text]]:bg-fill-subtle has-[>[data-slot=input-group-text]]:pe-2 has-[>[data-slot=input-group-text]]:shadow-[inset_-0.5px_0_0_var(--line)] has-[>[data-slot=input-group-text]]:rtl:shadow-[inset_0.5px_0_0_var(--line)]",
      "inline-end":
        "order-last self-stretch px-2 has-[>:last-child[data-slot=kbd][data-size=default],>:last-child[data-slot=kbd-group]>[data-size=default]]:pe-[calc((var(--input-group-height)-18px)/2)] has-[>:last-child[data-slot=kbd][data-size=sm],>:last-child[data-slot=kbd-group]>[data-size=sm]]:pe-[calc((var(--input-group-height)-14px)/2)] has-[>[data-slot=input-group-text]]:rounded-e-[inherit] has-[>[data-slot=input-group-text]]:bg-fill-subtle has-[>[data-slot=input-group-text]]:shadow-[inset_0.5px_0_0_var(--line)] has-[>[data-slot=input-group-text]]:rtl:shadow-[inset_-0.5px_0_0_var(--line)]",
      "block-start": "order-first w-full justify-start px-2 pt-2 [.border-b]:pb-2",
      "block-end": "order-last w-full justify-start px-2 pb-2 [.border-t]:pt-2",
    },
  },
});

function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  render,
  children,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: inputGroupAddonVariants({ align, className }),
        onClick: (e) => {
          onClick?.(e);
          if (e.defaultPrevented || (e.target instanceof Element && e.target.closest("button"))) {
            return;
          }
          e.currentTarget.parentElement
            ?.querySelector<HTMLElement>("[data-slot=input-group-control]")
            ?.focus();
        },
      },
      props,
      {
        children: (
          <InputGroupAddonContext.Provider value={align}>
            {children}
          </InputGroupAddonContext.Provider>
        ),
      },
    ),
    render,
    state: { slot: "input-group-addon", align },
  });
}

const inputGroupButtonVariants = cva({
  base: "focus-visible:outline-offset-1 group-has-[[data-slot=input-group-control]:disabled]/input-group:data-disabled:opacity-100",
  variants: {
    ghost: {
      true: "text-fg-muted [&_svg]:text-fg-dim",
    },
    size: {
      xs: "rounded-[max(var(--radius-xs),calc(var(--input-group-radius,var(--radius-md))-(var(--input-group-height,28px)-20px)/2))] [&_svg:not([class*='size-'])]:size-3.5",
      sm: "rounded-[max(var(--radius-xs),calc(var(--input-group-radius,var(--radius-md))-(var(--input-group-height,28px)-24px)/2))]",
      "icon-xs":
        "rounded-[max(var(--radius-xs),calc(var(--input-group-radius,var(--radius-md))-(var(--input-group-height,28px)-20px)/2))] p-0.5 [&_svg:not([class*='size-'])]:size-4",
      "icon-sm":
        "rounded-[max(var(--radius-xs),calc(var(--input-group-radius,var(--radius-md))-(var(--input-group-height,28px)-24px)/2))]",
    },
    align: {
      "inline-start": null,
      "inline-end": null,
      "block-start": null,
      "block-end": null,
    },
  },
  compoundVariants: [
    {
      size: ["xs", "icon-xs"],
      align: "inline-start",
      class: "first:ms-[calc((var(--input-group-height)-20px)/2-8px)]",
    },
    {
      size: ["xs", "icon-xs"],
      align: "inline-end",
      class: "last:me-[calc((var(--input-group-height)-20px)/2-8px)]",
    },
    {
      size: ["sm", "icon-sm"],
      align: "inline-start",
      class: "first:ms-[calc((var(--input-group-height)-24px)/2-8px)]",
    },
    {
      size: ["sm", "icon-sm"],
      align: "inline-end",
      class: "last:me-[calc((var(--input-group-height)-24px)/2-8px)]",
    },
  ],
});

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "type" | "size"> & {
  /** The height: `xs` 20px or `sm` 24px. The `icon-` sizes are squares of the same heights. */
  size?: VariantProps<typeof inputGroupButtonVariants>["size"];
  type?: "button" | "submit" | "reset";
}) {
  const align = React.useContext(InputGroupAddonContext);

  return (
    <Button
      data-slot="input-group-button"
      variant={variant}
      size={size}
      type={type}
      className={inputGroupButtonVariants({ ghost: variant === "ghost", size, align, className })}
      {...props}
    />
  );
}

function controlOf(element: Element | null) {
  return element
    ?.closest("[data-slot=input-group]")
    ?.querySelector<HTMLInputElement | HTMLTextAreaElement>("[data-slot=input-group-control]");
}

function InputGroupClear({
  ref,
  className,
  style,
  children,
  variant = "ghost",
  size = "icon-xs",
  render,
  ...props
}: React.ComponentProps<typeof InputGroupButton>) {
  return useRender({
    render: <InputGroupButton variant={variant} size={size} style={style} render={render} />,
    ref,
    props: mergeProps<"button">(
      {
        "aria-label": "Clear",
        className: cn(
          "group-has-[[data-slot=input-group-control]:is(:placeholder-shown,:disabled,[readonly])]/input-group:invisible",
          className,
        ),
        children: children ?? <XIcon />,
        onClick: (event) => {
          const control = controlOf(event.currentTarget);
          if (event.defaultPrevented || !control) return;
          const prototype =
            control instanceof HTMLTextAreaElement
              ? HTMLTextAreaElement.prototype
              : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(control, "");
          control.dispatchEvent(new Event("input", { bubbles: true }));
          control.focus();
        },
      },
      props,
    ),
    state: { slot: "input-group-clear" },
  });
}

function InputGroupText({ className, id, render, ...props }: useRender.ComponentProps<"span">) {
  const describedId = useInputGroupDescription(id);
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        id: describedId,
        className: cn(
          "flex items-center gap-1.5 [&_svg]:pointer-events-none [&_svg]:text-fg-dim [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "input-group-text" },
  });
}

function InputGroupPrefix({
  className,
  id,
  onClick,
  render,
  ...props
}: useRender.ComponentProps<"span">) {
  const describedId = useInputGroupDescription(id);
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        id: describedId,
        className: cn(
          "shrink-0 cursor-text ps-2 text-sm leading-none whitespace-nowrap text-fg-muted select-none group-has-[[data-slot=input-group-control]:disabled]/input-group:cursor-not-allowed group-has-[[data-slot=input-group-control][readonly]]/input-group:cursor-default group-has-[>[data-align=inline-start]]/input-group:ps-0 any-pointer-coarse:text-base",
          className,
        ),
        onClick: (event) => {
          onClick?.(event);
          const control = event.currentTarget.nextElementSibling;
          if (event.defaultPrevented || !(control instanceof HTMLInputElement)) return;
          control.focus();
          if (control.selectionStart === control.selectionEnd) control.setSelectionRange(0, 0);
        },
      },
      props,
    ),
    render,
    state: { slot: "input-group-prefix" },
  });
}

function InputGroupSuffix({
  className,
  id,
  onClick,
  render,
  ...props
}: useRender.ComponentProps<"span">) {
  const describedId = useInputGroupDescription(id);
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        id: describedId,
        className: cn(
          "shrink-0 cursor-text pe-2 text-sm leading-none whitespace-nowrap text-fg-muted select-none group-has-[[data-slot=input-group-control]:disabled]/input-group:cursor-not-allowed group-has-[[data-slot=input-group-control][readonly]]/input-group:cursor-default supports-[field-sizing:content]:flex-1 supports-[field-sizing:content]:shrink any-pointer-coarse:text-base",
          className,
        ),
        onClick: (event) => {
          onClick?.(event);
          const control = event.currentTarget.previousElementSibling;
          if (event.defaultPrevented || !(control instanceof HTMLInputElement)) return;
          control.focus();
          const end = control.value.length;
          if (control.selectionStart === control.selectionEnd) control.setSelectionRange(end, end);
        },
      },
      props,
    ),
    render,
    state: { slot: "input-group-suffix" },
  });
}

function InputGroupInput({
  className,
  placeholder = " ",
  "aria-describedby": describedBy,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "size" | "variant">) {
  const ariaDescribedBy = useInputGroupDescribedBy(describedBy);
  return (
    <Input
      data-slot="input-group-control"
      variant="plain"
      className={cn(
        "h-full flex-1 disabled:opacity-100 has-[+[data-slot=input-group-suffix]]:pe-0 supports-[field-sizing:content]:has-[+[data-slot=input-group-suffix]]:field-sizing-content supports-[field-sizing:content]:has-[+[data-slot=input-group-suffix]]:w-auto supports-[field-sizing:content]:has-[+[data-slot=input-group-suffix]]:max-w-full supports-[field-sizing:content]:has-[+[data-slot=input-group-suffix]]:flex-[0_1_auto] [[data-slot=input-group-prefix]+&]:ps-0",
        className,
      )}
      placeholder={placeholder}
      aria-describedby={ariaDescribedBy}
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  placeholder = " ",
  "aria-describedby": describedBy,
  ...props
}: Omit<React.ComponentProps<typeof Textarea>, "variant">) {
  const ariaDescribedBy = useInputGroupDescribedBy(describedBy);
  return (
    <Textarea
      data-slot="input-group-control"
      variant="plain"
      className={cn("flex-1 resize-none disabled:opacity-100", className)}
      placeholder={placeholder}
      aria-describedby={ariaDescribedBy}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupClear,
  InputGroupText,
  InputGroupInput,
  InputGroupPrefix,
  InputGroupSuffix,
  InputGroupTextarea,
};
