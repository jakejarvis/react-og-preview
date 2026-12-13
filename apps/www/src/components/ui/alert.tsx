import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { XIcon } from "@/components/ui/icons";
import { cn, cva, type VariantProps } from "@/lib/utils";

const alertVariants = cva({
  base: "group/alert relative grid w-full grid-cols-[minmax(0,1fr)] content-start items-start text-start has-data-[slot=alert-actions]:grid-cols-[minmax(0,1fr)_auto] has-[>svg]:grid-cols-[auto_minmax(0,1fr)] has-[>svg]:has-data-[slot=alert-actions]:grid-cols-[auto_minmax(0,1fr)_auto] *:[svg]:row-span-2 *:[svg]:mt-(--alert-inset)",
  variants: {
    variant: {
      default:
        "material-raised text-fg forced-colors:outline-1 forced-colors:-outline-offset-1 *:[svg]:text-fg-muted",
      info: "bg-info-subtle text-fg inset-ring-[0.5px] inset-ring-info-line *:[svg]:text-info-text",
      success:
        "bg-success-subtle text-fg inset-ring-[0.5px] inset-ring-success-line *:[svg]:text-success-text",
      warning:
        "bg-warning-subtle text-fg inset-ring-[0.5px] inset-ring-warning-line *:[svg]:text-warning-text",
      destructive:
        "bg-danger-subtle text-fg inset-ring-[0.5px] inset-ring-danger-line *:[svg]:text-danger-text",
    },
    size: {
      default:
        "gap-x-2 rounded-lg p-3 text-sm [--alert-inset:--spacing(1)] *:[svg]:h-5 *:[svg:not([class*='size-'])]:w-4",
      sm: "gap-x-1.5 rounded-md px-2 py-1.5 text-xs [--alert-inset:--spacing(0.5)] *:[svg]:h-4 *:[svg:not([class*='size-'])]:w-3.5",
    },
  },
});

function Alert({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">({ className: alertVariants({ variant, size, className }) }, props),
    render,
    state: { slot: "alert", size },
  });
}

function AlertTitle({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "px-1 pt-(--alert-inset) font-medium text-fg group-has-[>svg]/alert:col-start-2 [&_a]:rounded-xs [&_a]:underline [&_a]:decoration-line-strong [&_a]:decoration-[0.5px] [&_a]:underline-offset-2 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring [&:not(:has(~[data-slot=alert-description]))]:pb-(--alert-inset)",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "alert-title" },
  });
}

function AlertDescription({ className, render, ...props }: useRender.ComponentProps<"p">) {
  return useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      {
        className: cn(
          "mt-(--alert-inset) px-1 pb-(--alert-inset) font-normal text-fg-muted group-has-[>svg]/alert:col-start-2 [&_a]:rounded-xs [&_a]:font-medium [&_a]:underline [&_a]:decoration-line-strong [&_a]:decoration-[0.5px] [&_a]:underline-offset-2 [&_a]:hover:text-fg [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring [&_p:not(:last-child)]:mb-2",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "alert-description" },
  });
}

function AlertActions({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "col-start-2 row-span-2 row-start-1 mt-(--alert-inset) flex h-lh items-center gap-1 self-start justify-self-end group-has-[>svg]/alert:col-start-3",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "alert-actions" },
  });
}

function AlertClose({
  className,
  variant = "ghost",
  children,
  "aria-label": ariaLabel,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size">) {
  return (
    <Button
      data-slot="alert-close"
      aria-label={ariaLabel ?? (children == null ? "Dismiss" : undefined)}
      variant={variant}
      size="icon-sm"
      className={cn(
        "hit-area text-fg-muted group-data-[size=sm]/alert:size-5 hover:not-data-disabled:text-fg",
        className,
      )}
      {...props}
    >
      {children ?? <XIcon />}
    </Button>
  );
}

export { Alert, AlertTitle, AlertDescription, AlertActions, AlertClose };
