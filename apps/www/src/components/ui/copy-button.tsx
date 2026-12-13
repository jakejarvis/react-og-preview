"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { CheckIcon, CopyIcon, XIcon } from "@/components/ui/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { usePendingButton } from "@/hooks/use-pending";
import { cn } from "@/lib/utils";

type CopyButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "value" | "onClick" | "onCopy" | "children" | "size"
> & {
  /**
   * The text to copy, or a function that returns the text or a promise of it. The function runs
   * only when the button is pressed, for text that's costly to build or has to load first. While a
   * promise is loading, the button is disabled but keeps focus, and sets `data-pending` and
   * `aria-busy`.
   */
  value: string | (() => string | Promise<string>);
  /** The button's accessible name, also shown in its tooltip until the button is pressed. */
  "aria-label"?: string;
  /** How long the copied or failed state lasts before it resets, in milliseconds. */
  resetAfter?: number;
  /** Called with the text once it's on the clipboard. */
  onCopy?: (value: string) => void;
  /** One of Button's sizes. The `icon` sizes keep the button square. */
  size?: React.ComponentProps<typeof Button>["size"];
  /**
   * What screen readers announce when the promise from `value` hasn't settled after a second.
   * Pass an empty string to announce nothing.
   * @default "Loading"
   */
  pendingAnnouncement?: string;
  /**
   * What the tooltip shows and screen readers announce once the text is on the clipboard.
   * @default "Copied"
   */
  copiedLabel?: string;
  /**
   * What the tooltip shows and screen readers announce when copying fails.
   * @default "Couldn’t copy. Select the text to copy it."
   */
  failedLabel?: string;
};

const iconClassName =
  "transition-[opacity,scale,filter] duration-move ease-out-quint motion-reduce:transition-opacity";

function CopyButton({
  value,
  resetAfter = 2000,
  onCopy,
  variant = "ghost",
  size = "icon-sm",
  "aria-label": ariaLabel = "Copy",
  pendingAnnouncement = "Loading",
  copiedLabel = "Copied",
  failedLabel = "Couldn’t copy. Select the text to copy it.",
  className,
  ...props
}: CopyButtonProps) {
  const { copy, status } = useCopyToClipboard({ resetAfter, onCopy });
  const [repeat, setRepeat] = React.useState(false);
  const message = status === "copied" ? copiedLabel : status === "failed" ? failedLabel : "";

  const action = usePendingButton(
    () => {
      let text: string | Promise<string>;
      try {
        text = typeof value === "function" ? value() : value;
      } catch (error) {
        text = Promise.reject(error);
      }
      const copied = copy(text).then(() => setRepeat((previous) => !previous));
      return typeof text === "string" ? undefined : copied;
    },
    { announcement: pendingAnnouncement },
  );

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          closeOnClick={false}
          render={
            <Button
              data-slot="copy-button"
              data-status={status}
              variant={variant}
              size={size}
              aria-label={ariaLabel}
              className={cn(
                "inline-grid place-items-center *:col-start-1 *:row-start-1",
                className,
              )}
              onClick={action.onClick}
              {...props}
              {...action.pendingProps}
            />
          }
        >
          <CopyIcon
            className={cn(
              iconClassName,
              "group-not-data-[status=idle]/button:opacity-0 motion-safe:group-not-data-[status=idle]/button:scale-50 motion-safe:group-not-data-[status=idle]/button:blur-[2px]",
            )}
          />
          <CheckIcon
            className={cn(
              iconClassName,
              "text-success-text group-not-data-[status=copied]/button:opacity-0 motion-safe:group-not-data-[status=copied]/button:scale-50 motion-safe:group-not-data-[status=copied]/button:blur-[2px]",
            )}
          />
          <XIcon
            className={cn(
              iconClassName,
              "text-danger-text group-not-data-[status=failed]/button:opacity-0 motion-safe:group-not-data-[status=failed]/button:scale-50 motion-safe:group-not-data-[status=failed]/button:blur-[2px]",
            )}
          />
        </TooltipTrigger>
        <TooltipContent>{message || ariaLabel}</TooltipContent>
      </Tooltip>
      <span className="sr-only" aria-live="polite">
        {message && repeat ? `${message}\u00a0` : message}
      </span>
    </>
  );
}

export { CopyButton, type CopyButtonProps };
