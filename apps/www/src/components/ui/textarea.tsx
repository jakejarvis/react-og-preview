"use client";

import * as React from "react";

import { FieldControl } from "@/components/ui/field";
import { cva, type VariantProps } from "@/lib/utils";

const textareaVariants = cva({
  base: "flex field-sizing-content min-h-20 w-full min-w-0 border-0 py-(--textarea-padding-y) text-sm leading-[1.4] font-normal text-fg outline-1 -outline-offset-1 outline-transparent transition-[background,outline-color,box-shadow,--tint] duration-feedback ease-out placeholder:text-fg-faint placeholder:select-none disabled:cursor-not-allowed disabled:caret-transparent disabled:opacity-50 aria-invalid:text-danger-text aria-invalid:caret-danger-text aria-invalid:placeholder:text-danger-text any-pointer-coarse:text-base [&[readonly]:enabled]:cursor-default",
  variants: {
    variant: {
      default:
        "rounded-md bg-surface tintable px-2 shadow-input [--textarea-padding-y:--spacing(2.5)] hover:not-focus:not-disabled:not-aria-invalid:not-[[readonly]]:tint-hover focus:not-aria-invalid:shadow-none focus:not-aria-invalid:outline-ring aria-invalid:shadow-none aria-invalid:outline-danger-text aria-invalid:focus:outline-2 aria-invalid:focus:-outline-offset-2 forced-colors:outline-[CanvasText] forced-colors:focus:not-aria-invalid:outline-[Highlight]",
      plain:
        "rounded-none bg-transparent px-2 [--textarea-padding-y:--spacing(2.5)] forced-colors:outline-none",
      underline:
        "rounded-none bg-transparent px-0 shadow-[inset_0_-1px_var(--line-strong)] outline-none [--textarea-padding-y:--spacing(2)] hover:not-focus:not-disabled:not-aria-invalid:not-[[readonly]]:shadow-[inset_0_-1px_var(--fg-faint)] focus:not-aria-invalid:shadow-[inset_0_-1px_var(--ring)] aria-invalid:shadow-[inset_0_-1px_var(--danger-text)] aria-invalid:focus:shadow-[inset_0_-2px_var(--danger-text)] forced-colors:border-b forced-colors:focus:not-aria-invalid:border-[Highlight]",
    },
    maxRows: {
      true: "max-h-[calc(var(--textarea-max-rows)*1lh+2*var(--textarea-padding-y))] min-h-[min(--spacing(20),calc(var(--textarea-max-rows)*1lh+2*var(--textarea-padding-y)))]",
    },
  },
});

function Textarea({
  className,
  variant = "default",
  submitShortcut,
  onSubmit,
  onKeyDown,
  maxRows,
  style,
  ...props
}: Omit<React.ComponentProps<"textarea">, "onSubmit"> &
  Pick<React.ComponentProps<typeof FieldControl>, "onValueChange" | "render"> &
  Pick<VariantProps<typeof textareaVariants>, "variant"> & {
    /** `underline` renders a line under the textarea instead of a box. `plain` renders neither, nor a focus ring, for a textarea inside a wrapper that draws them, as Input Group does. */
    variant?: VariantProps<typeof textareaVariants>["variant"];
    /** Submits the textarea's form from the keyboard. With `"enter"`, Enter submits and Shift+Enter starts a new line. With `"mod+enter"`, Enter starts a new line and Command+Enter or Control+Enter submits. Neither submits while an input method is composing. Without a form or `onSubmit`, the keys keep their usual behavior. */
    submitShortcut?: "enter" | "mod+enter";
    /** Called with the value when the submit shortcut is pressed, instead of submitting the form. */
    onSubmit?: (value: string, event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    /** How many lines the textarea grows to before it scrolls. Without it, the textarea grows to fit all of its content. */
    maxRows?: number;
  }) {
  return (
    <FieldControl
      render={<textarea />}
      data-slot="textarea"
      data-variant={variant}
      style={
        maxRows ? ({ "--textarea-max-rows": maxRows, ...style } as React.CSSProperties) : style
      }
      className={textareaVariants({ variant, maxRows: maxRows !== undefined, className })}
      enterKeyHint={submitShortcut === "enter" ? "send" : undefined}
      aria-keyshortcuts={
        submitShortcut === "enter"
          ? "Enter"
          : submitShortcut === "mod+enter"
            ? "Meta+Enter Control+Enter"
            : undefined
      }
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Field.Control types its handlers for an input, and this renders a textarea
      {...({
        ...props,
        onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
          onKeyDown?.(event);
          if (
            !submitShortcut ||
            event.defaultPrevented ||
            event.key !== "Enter" ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229 ||
            event.altKey ||
            event.shiftKey ||
            (submitShortcut === "enter") === (event.metaKey || event.ctrlKey)
          ) {
            return;
          }
          const textarea = event.currentTarget;
          if (!onSubmit && !textarea.form) return;
          event.preventDefault();
          if (onSubmit) onSubmit(textarea.value, event);
          else textarea.form?.requestSubmit();
        },
      } as unknown as React.ComponentProps<typeof FieldControl>)}
    />
  );
}

export { Textarea };
