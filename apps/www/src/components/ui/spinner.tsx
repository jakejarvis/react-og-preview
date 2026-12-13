import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@/lib/utils";

function Spinner({
  className,
  render,
  ...props
}: Omit<useRender.ComponentProps<"svg">, "children">) {
  const labelled = props["aria-label"] != null || props["aria-labelledby"] != null;
  return useRender({
    defaultTagName: "svg",
    props: mergeProps<"svg">(
      {
        role: labelled ? "status" : undefined,
        "aria-hidden": labelled ? undefined : true,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        className: cn(
          "size-4 shrink-0 origin-center animate-spin text-fg-dim [animation-duration:2s] in-[button]:text-current motion-reduce:animate-pulse",
          className,
        ),
      },
      props,
      {
        children: (
          <>
            <circle cx="12" cy="12" r="9.5" opacity="0.1" />
            <circle
              cx="12"
              cy="12"
              r="9.5"
              strokeDasharray="42 150"
              strokeDashoffset="-16"
              className="animate-spinner-dash motion-reduce:animate-none"
            />
          </>
        ),
      },
    ),
    render,
    state: { slot: "spinner" },
  });
}

export { Spinner };
