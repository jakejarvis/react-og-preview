import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { Separator } from "@/components/ui/separator";
import { cn, cva, type VariantProps } from "@/lib/utils";

const buttonVariants = cva({
  base: "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap tabular-nums select-none focus-visible:outline-2 focus-visible:outline-offset-[2.5px] focus-visible:outline-ring has-[[data-icon=inline-end]:not([data-show])]:pe-(--button-icon-padding) not-data-pending:has-[[data-icon=inline-end][data-show=idle]]:pe-(--button-icon-padding) has-[[data-icon=inline-start]:not([data-show])]:ps-(--button-icon-padding) not-data-pending:has-[[data-icon=inline-start][data-show=idle]]:ps-(--button-icon-padding) has-[>[data-slot=kbd]:last-child,>[data-slot=kbd-group]:last-child]:pe-(--button-kbd-padding) aria-invalid:inset-ring aria-invalid:inset-ring-danger-text data-pending:has-[[data-icon=inline-end][data-show=pending]]:pe-(--button-icon-padding) data-pending:has-[[data-icon=inline-start][data-show=pending]]:ps-(--button-icon-padding) data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:[&_[data-show=idle]]:hidden not-data-pending:[&_[data-show=pending]]:hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      default:
        "bg-button gloss text-fg shadow-button transition-[--tint] duration-feedback ease-out [--raised-background:var(--gloss)_var(--button)] [--raised-divider:var(--line-strong)] hover:not-data-disabled:tint-hover active:not-data-disabled:tint-pressed data-popup-open:aria-expanded:tint-pressed forced-colors:border",
      primary:
        "bg-primary gloss-strong text-primary-fg shadow-button-primary transition-[--tint] duration-feedback ease-out [--raised-background:var(--gloss-strong)_var(--primary)] [--raised-divider:color-mix(in_oklab,var(--primary-fg)_30%,transparent)] text-shadow-raised hover:not-data-disabled:tint-primary-hover active:not-data-disabled:tint-primary-pressed forced-colors:border data-disabled:opacity-40 [&_svg]:drop-shadow-raised",
      outline:
        "inset-ring-[0.5px] inset-ring-line-subtle transition-[background-color,color] duration-feedback ease-out hover:not-data-disabled:bg-hover active:not-data-disabled:bg-pressed data-popup-open:aria-expanded:bg-pressed forced-colors:border",
      ghost:
        "transition-[background-color,color] duration-feedback ease-out hover:not-data-disabled:bg-hover active:not-data-disabled:bg-pressed data-popup-open:aria-expanded:bg-pressed",
      destructive:
        "bg-button gloss text-danger-text shadow-button transition-[--tint] duration-feedback ease-out [--raised-background:var(--gloss)_var(--button)] [--raised-divider:var(--line-strong)] hover:not-data-disabled:tint-hover active:not-data-disabled:tint-pressed data-popup-open:aria-expanded:tint-pressed forced-colors:border",
      link: "h-auto! rounded-xs px-0! text-fg-muted underline decoration-line-strong decoration-[0.5px] underline-offset-2 transition-[color,text-decoration-color] duration-feedback ease-out hover:not-data-disabled:text-fg focus-visible:outline-offset-2",
    },
    size: {
      xs: "h-5 gap-1 rounded-sm px-1.5 text-xs [--button-icon-padding:--spacing(1)] [--button-kbd-padding:1px] [&_svg:not([class*='size-'])]:size-3 [:not([data-slot=button-group])>&]:hit-area [[data-slot=button-group]>&]:h-6 [[data-slot=button-group]>&]:min-w-6",
      sm: "h-6 rounded-sm px-[9px] [--button-icon-padding:7px] [--button-kbd-padding:3px] [&_svg:not([class*='size-'])]:size-3.5",
      default: "h-7 px-[11px] [--button-icon-padding:9px] [--button-kbd-padding:5px]",
      lg: "h-8 px-[15px] [--button-icon-padding:13px] [--button-kbd-padding:7px]",
      "icon-xs":
        "size-5 rounded-sm [&_svg:not([class*='size-'])]:size-3.5 [:not([data-slot=button-group])>&]:hit-area [[data-slot=button-group]>&]:size-6",
      "icon-sm": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
      icon: "size-7",
      "icon-lg": "size-8",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-raised={
        variant === "primary"
          ? "primary"
          : variant === "default" || variant === "destructive"
            ? "default"
            : undefined
      }
      data-size={size}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}

const buttonGroupVariants = cva({
  base: [
    "flex w-fit items-stretch [--button-group-radius:var(--radius-md)] *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
    "[&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:rounded-(--button-group-radius)! [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:shadow-button [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:has-[>[data-raised=primary]]:shadow-button-primary [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot=button-group-separator]]:hidden [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot]]:relative [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot]]:m-0 [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot]]:shadow-none [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot]~[data-slot]]:before:absolute [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot]~[data-slot]]:before:inset-(--button-group-joint) [&:not(:has(>[data-slot]:not([data-raised],[data-slot=button-group-separator])),:has(>[data-raised=default]):has(>[data-raised=primary]))]:[&>[data-slot]~[data-slot]]:before:[background:linear-gradient(var(--raised-divider),var(--raised-divider)),var(--raised-background)]",
  ],
  variants: {
    size: {
      xs: "[--button-group-radius:var(--radius-sm)]",
      sm: "[--button-group-radius:var(--radius-sm)]",
      default: null,
      lg: null,
    },
    orientation: {
      horizontal:
        "[--button-group-joint:0_calc(100%-0.5px)_0_0] *:data-slot:rounded-e-none rtl:[--button-group-joint:0_0_0_calc(100%-0.5px)] [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-(--button-group-radius)! [&>[data-slot]~[data-slot]]:-ms-[0.5px] [&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-slot]~[data-slot]]:border-s-0",
      vertical:
        "flex-col [--button-group-joint:0_0_calc(100%-0.5px)_0] *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-(--button-group-radius)! [&>[data-slot]~[data-slot]]:-mt-[0.5px] [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
    },
  },
});

function ButtonGroup({
  className,
  size = "default",
  orientation = "horizontal",
  render,
  ...props
}: useRender.ComponentProps<"div"> &
  VariantProps<typeof buttonGroupVariants> & {
    /** The size of the controls inside it, so the group's corners round as theirs do: `xs` and `sm` for `xs`, `sm`, `icon-xs` or `icon-sm` controls. */
    size?: VariantProps<typeof buttonGroupVariants>["size"];
  }) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      { role: "group", className: buttonGroupVariants({ size, orientation, className }) },
      props,
    ),
    render,
    state: { slot: "button-group", size, orientation },
  });
}

function ButtonGroupText({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-2 rounded-[var(--button-group-radius,var(--radius-md))] bg-fill-subtle px-2.5 text-sm font-normal text-fg-muted shadow-button [--raised-background:var(--fill-subtle)] [--raised-divider:var(--line-strong)] forced-colors:border [&_svg]:pointer-events-none [&_svg]:text-fg-dim [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "button-group-text",
      raised: "default",
    },
  });
}

const buttonGroupSeparatorVariants = cva({
  base: "relative z-1 [[data-slot=button-group][data-orientation=vertical]>&]:h-px [[data-slot=button-group][data-orientation=vertical]>&]:w-auto [[data-slot=button-group][data-orientation=vertical]>&]:scale-x-100 [[data-slot=button-group][data-orientation=vertical]>&]:scale-y-50",
  variants: {
    orientation: {
      horizontal: "w-auto",
      vertical: "h-auto",
    },
  },
});

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={buttonGroupSeparatorVariants({ orientation, className })}
      {...props}
    />
  );
}

export { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonVariants };
