import { Input as InputPrimitive } from "@base-ui/react/input";
import * as React from "react";

import { cva, type VariantProps } from "@/lib/utils";

const inputVariants = cva({
  base: "w-full min-w-0 border-0 text-sm leading-none font-normal text-fg outline-1 -outline-offset-1 outline-transparent transition-[background,outline-color,box-shadow,--tint] duration-feedback ease-out file:me-2 file:inline-flex file:h-full file:items-center file:rounded-s-[inherit] file:border-e-[0.5px] file:border-line file:bg-fill-subtle file:px-2 file:text-sm file:font-medium file:text-fg placeholder:text-fg-faint placeholder:select-none disabled:cursor-not-allowed disabled:caret-transparent disabled:opacity-50 aria-invalid:text-danger-text aria-invalid:caret-danger-text aria-invalid:placeholder:text-danger-text any-pointer-coarse:text-base [&::-webkit-search-cancel-button]:appearance-none [&[readonly]:enabled]:cursor-default [&[type=file]]:text-fg-muted [&[type=file]:enabled]:cursor-pointer",
  variants: {
    variant: {
      default:
        "rounded-md bg-surface tintable px-2 shadow-input file:-ms-2 hover:not-focus:not-disabled:not-aria-invalid:not-[[readonly]]:tint-hover focus:not-aria-invalid:shadow-none focus:not-aria-invalid:outline-ring aria-invalid:shadow-none aria-invalid:outline-danger-text aria-invalid:focus:outline-2 aria-invalid:focus:-outline-offset-2 forced-colors:outline-[CanvasText] forced-colors:focus:not-aria-invalid:outline-[Highlight]",
      plain: "rounded-none bg-transparent px-2 file:-ms-2 forced-colors:outline-none",
      underline:
        "rounded-none bg-transparent px-0 shadow-[inset_0_-1px_var(--line-strong)] outline-none hover:not-focus:not-disabled:not-aria-invalid:not-[[readonly]]:shadow-[inset_0_-1px_var(--fg-faint)] focus:not-aria-invalid:shadow-[inset_0_-1px_var(--ring)] aria-invalid:shadow-[inset_0_-1px_var(--danger-text)] aria-invalid:focus:shadow-[inset_0_-2px_var(--danger-text)] forced-colors:border-b forced-colors:focus:not-aria-invalid:border-[Highlight]",
    },
    size: {
      sm: "h-6",
      default: "h-7",
      lg: "h-8",
    },
  },
  compoundVariants: [{ variant: "default", size: "sm", class: "rounded-sm" }],
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

function Input({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<React.ComponentProps<"input">, "size"> &
  Pick<InputPrimitive.Props, "onValueChange" | "render"> &
  VariantProps<typeof inputVariants> & {
    /** `underline` renders a line under the input instead of a box. `plain` renders neither, nor a focus ring, for an input inside a wrapper that draws them, as Input Group does. */
    variant?: VariantProps<typeof inputVariants>["variant"];
    /** The height: `sm` 24px, `default` 28px, `lg` 32px. */
    size?: VariantProps<typeof inputVariants>["size"];
  }) {
  return (
    <InputPrimitive
      data-slot="input"
      data-variant={variant}
      data-size={size}
      className={inputVariants({ variant, size, className })}
      {...props}
    />
  );
}

export { Input, inputVariants };
