import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import * as React from "react";

import { cva } from "@/lib/utils";

const separatorVariants = cva({
  base: "shrink-0 self-stretch border-none",
  variants: {
    orientation: {
      horizontal: "w-full",
      vertical: null,
    },
    labelled: {
      true: "flex items-center gap-2 text-sm leading-5 text-fg-muted select-none before:flex-1 before:bg-line-strong after:flex-1 after:bg-line-strong",
      false: "bg-line-strong",
    },
  },
  compoundVariants: [
    {
      orientation: "horizontal",
      labelled: true,
      class: "before:h-px before:scale-y-50 after:h-px after:scale-y-50",
    },
    {
      orientation: "vertical",
      labelled: true,
      class: "flex-col before:w-px before:scale-x-50 after:w-px after:scale-x-50",
    },
    { orientation: "horizontal", labelled: false, class: "h-px scale-y-50" },
    { orientation: "vertical", labelled: false, class: "w-px scale-x-50" },
  ],
});

function Separator({
  className,
  orientation = "horizontal",
  children,
  ...props
}: SeparatorPrimitive.Props) {
  const labelId = React.useId();
  const label = children != null && children !== false;
  const text = typeof children === "string" || typeof children === "number";

  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      aria-label={label && text ? String(children) : undefined}
      aria-labelledby={label && !text ? labelId : undefined}
      className={separatorVariants({ orientation, labelled: label, className })}
      {...props}
    >
      {label && !text ? (
        <span id={labelId} className="contents">
          {children}
        </span>
      ) : (
        children
      )}
    </SeparatorPrimitive>
  );
}

export { Separator };
