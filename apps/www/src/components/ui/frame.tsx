import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Truncate } from "@/components/ui/truncate";
import { cn, cva } from "@/lib/utils";

const frameActionVariants = cva({
  base: "hit-area relative text-fg-muted hover:not-data-disabled:text-fg focus-visible:outline-offset-1 [&_svg:not([class*='text-'])]:text-current",
});

function Frame({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "relative isolate flex min-w-0 flex-col rounded-md bg-fill-subtle [--backdrop:var(--fill-subtle)] after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:shadow-[inset_0_0_0_0.5px_var(--line-subtle)] after:content-[''] has-[>[data-frame]]:p-0.5 forced-colors:outline-1 forced-colors:-outline-offset-1",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "frame" },
  });
}

function FrameHeader({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-7.5 shrink-0 items-center gap-1 ps-2.5 pe-1.25 select-none has-[>svg:first-child]:ps-2 *:[svg]:pointer-events-none *:[svg]:me-0.5 *:[svg]:shrink-0 *:[svg]:text-fg-dim *:[svg:not([class*='size-'])]:size-3.5",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "frame-header", frame: "header" },
  });
}

function FrameTitle({ className, children, render, ...props }: useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        children:
          typeof children === "string" ? (
            <Truncate position="middle">{children}</Truncate>
          ) : (
            children
          ),
        className: cn("me-1 min-w-0 flex-1 truncate text-xs font-medium text-fg-muted", className),
      },
      props,
    ),
    render,
    state: { slot: "frame-title" },
  });
}

function FrameActions({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      { className: cn("ms-auto flex shrink-0 items-center gap-1", className) },
      props,
    ),
    render,
    state: { slot: "frame-actions" },
  });
}

function FrameAction({
  className,
  size = "icon-xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "variant">) {
  return (
    <Button
      data-slot="frame-action"
      variant="ghost"
      size={size}
      className={frameActionVariants({ className })}
      {...props}
    />
  );
}

function FrameBody({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "relative min-h-0 min-w-0 grow overflow-hidden rounded-[inherit] bg-surface [--backdrop:var(--surface)] forced-colors:outline-1 forced-colors:-outline-offset-1 [&:has(~[data-frame=footer])]:rounded-sm [&:has(~[data-frame=footer])]:shadow-raised [[data-frame=header]~&]:rounded-sm [[data-frame=header]~&]:shadow-raised",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "frame-body" },
  });
}

function FrameFooter({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-7.5 shrink-0 items-center gap-1 ps-2.5 pe-1.25 text-xs text-fg-muted select-none has-[>svg:first-child]:ps-2 *:[svg]:pointer-events-none *:[svg]:me-0.5 *:[svg]:shrink-0 *:[svg]:text-fg-dim *:[svg:not([class*='size-'])]:size-3.5",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "frame-footer", frame: "footer" },
  });
}

export {
  Frame,
  FrameHeader,
  FrameTitle,
  FrameActions,
  FrameAction,
  FrameBody,
  FrameFooter,
  frameActionVariants,
};
