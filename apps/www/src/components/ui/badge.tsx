import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cva, type VariantProps } from "@/lib/utils";

const badgeVariants = cva({
  base: "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border-[0.5px] font-medium whitespace-nowrap tabular-nums select-none focus-visible:outline-2 focus-visible:outline-offset-[2.5px] focus-visible:outline-ring [a,button]:hit-area [a,button]:relative [a,button]:overflow-visible [&>svg]:pointer-events-none [&>svg]:shrink-0",
  variants: {
    variant: {
      default:
        "border-line-strong bg-fill tintable text-fg transition-[--tint] duration-feedback ease-out [a,button:not(:disabled)]:hover:tint-hover",
      muted:
        "border-line bg-fill tintable text-fg-muted transition-[--tint] duration-feedback ease-out [a,button:not(:disabled)]:hover:tint-hover",
      inverted:
        "border-transparent bg-fg tintable text-surface transition-[--tint] duration-feedback ease-out [a,button:not(:disabled)]:hover:tint-primary-hover",
      urgent:
        "border-transparent bg-danger tintable text-danger-fg transition-[--tint] duration-feedback ease-out [a,button:not(:disabled)]:hover:tint-brand-hover",
      destructive: "border-danger-line bg-danger-subtle font-normal text-danger-text",
      success: "border-success-line bg-success-subtle font-normal text-success-text",
      warning: "border-warning-line bg-warning-subtle font-normal text-warning-text",
      info: "border-info-line bg-info-subtle font-normal text-info-text",
    },
    size: {
      sm: "h-3.5 min-w-3.5 gap-0.5 rounded-xs px-[3px] text-[10px] leading-none [&>svg:not([class*='size-'])]:size-2.5",
      default:
        "h-4 min-w-4 rounded-xs px-1 text-2xs leading-none [&>svg:not([class*='size-'])]:size-3",
      lg: "h-5 min-w-5 rounded-sm px-1.5 text-xs leading-none [&>svg:not([class*='size-'])]:size-3.5",
    },
    shape: {
      default: null,
      pill: "rounded-full",
    },
  },
});

function Badge({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: badgeVariants({ variant, size, shape, className }),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
      size,
      shape,
    },
  });
}

export { Badge };
