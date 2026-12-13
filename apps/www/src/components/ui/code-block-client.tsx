"use client";

import { DirectionProvider } from "@base-ui/react/direction-provider";
import { createChangeEventDetails } from "@base-ui/react/internals/createBaseUIEventDetails";
import { mergeProps } from "@base-ui/react/merge-props";
import type { BaseUIChangeEventDetails } from "@base-ui/react/types";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { CopyButton, type CopyButtonProps } from "@/components/ui/copy-button";
import {
  Frame,
  FrameAction,
  FrameActions,
  FrameBody,
  FrameHeader,
  FrameTitle,
  frameActionVariants,
} from "@/components/ui/frame";
import { ChevronDownIcon, DownloadIcon, TextWrapIcon } from "@/components/ui/icons";
import { ScrollArea, ScrollAreaScrollbar } from "@/components/ui/scroll-area";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn, cva } from "@/lib/utils";

type CodeBlockChangeEventDetails = BaseUIChangeEventDetails<"none" | "trigger-press">;

type CodeBlockContextValue = {
  code: string;
  wrap: boolean;
  setWrap: (wrap: boolean, eventDetails: CodeBlockChangeEventDetails) => void;
  titleId: string;
  setTitled: (titled: boolean) => void;
};

const CodeBlockContext = React.createContext<CodeBlockContextValue | null>(null);

function useCodeBlockContext() {
  const context = React.useContext(CodeBlockContext);
  if (!context) throw new Error("CodeBlock parts must be inside a CodeBlock.");
  return context;
}

type CodeBlockRootProps = useRender.ComponentProps<"div"> & {
  code: string;
  language: string | undefined;
  label: string;
  gutter: React.ReactNode;
  lines: React.ReactNode;
  collapsible: boolean;
  wrap: boolean | undefined;
  defaultWrap: boolean;
  onWrapChange: ((wrap: boolean, eventDetails: CodeBlockChangeEventDetails) => void) | undefined;
  expanded: boolean | undefined;
  defaultExpanded: boolean;
  onExpandedChange:
    | ((expanded: boolean, eventDetails: CodeBlockChangeEventDetails) => void)
    | undefined;
  expandLabel: React.ReactNode;
  collapseLabel: React.ReactNode;
};

const codeBlockBodyVariants = cva({
  base: "flex flex-col font-mono text-sm leading-5.5",
  variants: {
    collapsible: {
      true: "flex-none transition-[height] [overflow-anchor:none] motion-reduce:transition-none",
      false: null,
    },
    collapsed: {
      true: "ease-in",
      false: null,
    },
  },
  compoundVariants: [{ collapsible: true, collapsed: false, class: "ease-out" }],
});

const codeBlockInnerVariants = cva({
  base: "flex items-start",
  variants: {
    collapsible: {
      true: "pb-10",
      false: null,
    },
  },
});

const codeBlockExpandAreaVariants = cva({
  base: "pointer-events-none absolute inset-x-0 bottom-0 flex h-[calc(4lh+--spacing(5.5))] items-end justify-center pb-3 font-sans before:absolute before:inset-0 before:bg-[linear-gradient(to_top,var(--backdrop),color-mix(in_oklab,var(--backdrop)_50%,transparent)_40%,transparent)] before:transition-opacity",
  variants: {
    collapsed: {
      true: "before:duration-collapse-out before:ease-in",
      false: "before:opacity-0 before:duration-collapse-in before:ease-out",
    },
  },
});

function CodeBlockRoot({
  code,
  language,
  label,
  gutter,
  lines,
  collapsible,
  wrap: wrapProp,
  defaultWrap,
  onWrapChange,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  expandLabel,
  collapseLabel,
  ref,
  className,
  render,
  children,
  ...props
}: CodeBlockRootProps) {
  const titleId = React.useId();
  const [titled, setTitled] = React.useState(false);
  const [uncontrolledWrap, setUncontrolledWrap] = React.useState(defaultWrap);
  const wrap = wrapProp ?? uncontrolledWrap;
  const onWrapChangeRef = React.useRef(onWrapChange);
  React.useLayoutEffect(() => {
    onWrapChangeRef.current = onWrapChange;
  });

  const setWrap = React.useCallback((next: boolean, eventDetails: CodeBlockChangeEventDetails) => {
    onWrapChangeRef.current?.(next, eventDetails);
    if (!eventDetails.isCanceled) setUncontrolledWrap(next);
  }, []);

  const bodyId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [uncontrolledExpanded, setUncontrolledExpanded] = React.useState(defaultExpanded);
  const expanded = expandedProp ?? uncontrolledExpanded;
  const collapsed = collapsible && !expanded;
  const [fullHeight, setFullHeight] = React.useState<number | null>(null);
  const [moving, setMoving] = React.useState(false);
  const [lastExpanded, setLastExpanded] = React.useState(expanded);

  if (expanded !== lastExpanded) {
    setLastExpanded(expanded);
    if (collapsible && fullHeight !== null) setMoving(true);
  }

  React.useEffect(() => {
    const inner = innerRef.current;
    if (!collapsible || !inner) return undefined;
    const observer = new ResizeObserver(() => setFullHeight(inner.offsetHeight));
    observer.observe(inner);
    return () => observer.disconnect();
  }, [collapsible]);

  const toggleExpanded = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = !expanded;
    const eventDetails = createChangeEventDetails(
      "trigger-press",
      event.nativeEvent,
      event.currentTarget,
    );
    onExpandedChange?.(next, eventDetails);
    if (eventDetails.isCanceled) return;
    const root = rootRef.current;
    if (!next && root && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
    if (expandedProp === undefined) setUncontrolledExpanded(next);
  };

  const settle = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && event.propertyName === "height") setMoving(false);
  };

  const context = React.useMemo(
    () => ({ code, wrap, setWrap, titleId, setTitled }),
    [code, wrap, setWrap, titleId],
  );

  const element = useRender({
    defaultTagName: "div",
    ref: ref ? [rootRef, ref] : rootRef,
    props: mergeProps<"div">(
      {
        role: "group",
        "aria-labelledby": titled ? titleId : undefined,
        className: cn("group/code-block w-full", className),
      },
      props,
      {
        children: (
          <>
            {children}
            <DirectionProvider direction="ltr">
              <FrameBody
                id={bodyId}
                dir="ltr"
                data-slot="code-block-body"
                className={codeBlockBodyVariants({ collapsible, collapsed })}
                style={
                  collapsible
                    ? {
                        height: collapsed
                          ? "calc((var(--code-block-collapsed-lines) + 1) * 1lh + 2rem)"
                          : (fullHeight ?? undefined),
                        transitionDuration: moving
                          ? expanded
                            ? "var(--transition-duration-collapse-in)"
                            : "var(--transition-duration-collapse-out)"
                          : "0ms",
                      }
                    : undefined
                }
                onTransitionEnd={settle}
                onTransitionCancel={settle}
              >
                <div
                  ref={innerRef}
                  data-slot="code-block-inner"
                  className={codeBlockInnerVariants({ collapsible })}
                >
                  {gutter}
                  <ScrollArea
                    className="min-w-0 flex-1 [--scroll-fade-size:1rem]"
                    viewportProps={{
                      render: (viewportProps, { hasOverflowX, hasOverflowY }) => (
                        <div
                          {...viewportProps}
                          {...(hasOverflowX || hasOverflowY
                            ? {
                                role: "region",
                                "aria-labelledby": titled ? titleId : undefined,
                                "aria-label": titled ? undefined : label,
                              }
                            : undefined)}
                        />
                      ),
                    }}
                  >
                    {lines}
                    <ScrollAreaScrollbar orientation="horizontal" />
                  </ScrollArea>
                </div>
                {collapsible && (
                  <div
                    data-slot="code-block-expand-area"
                    className={codeBlockExpandAreaVariants({ collapsed })}
                  >
                    <Button
                      data-slot="code-block-expand"
                      aria-expanded={expanded}
                      aria-controls={bodyId}
                      onClick={toggleExpanded}
                      className="pointer-events-auto bg-button/70 backdrop-blur-sm backdrop-saturate-150"
                    >
                      <ChevronDownIcon
                        data-icon="inline-start"
                        className="transition-transform duration-move ease-out group-aria-expanded/button:rotate-180 motion-reduce:transition-none"
                      />
                      {expanded ? collapseLabel : expandLabel}
                    </Button>
                  </div>
                )}
              </FrameBody>
            </DirectionProvider>
          </>
        ),
      },
    ),
    render: <Frame render={render} />,
    state: {
      slot: "code-block",
      language,
      wrap,
      collapsed,
      expanded: collapsible && expanded,
    },
  });

  return <CodeBlockContext.Provider value={context}>{element}</CodeBlockContext.Provider>;
}

function CodeBlockHeader(props: React.ComponentProps<typeof FrameHeader>) {
  return <FrameHeader data-slot="code-block-header" {...props} />;
}

function CodeBlockTitle(props: React.ComponentProps<typeof FrameTitle>) {
  const { titleId, setTitled } = useCodeBlockContext();
  React.useLayoutEffect(() => {
    setTitled(true);
    return () => setTitled(false);
  }, [setTitled]);

  return <FrameTitle id={titleId} data-slot="code-block-title" {...props} />;
}

const floatingButtonClassName =
  "[[data-slot=code-block]>[data-slot=code-block-actions]>&]:size-6 [[data-slot=code-block]>[data-slot=code-block-actions]>&]:[&_svg:not([class*='size-'])]:size-4";

function CodeBlockActions({ className, ...props }: React.ComponentProps<typeof FrameActions>) {
  return (
    <FrameActions
      data-slot="code-block-actions"
      className={cn(
        "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:right-0 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:bg-surface [[data-slot=code-block]>&]:pr-2 [[data-slot=code-block]>&]:shadow-[-8px_0_8px_var(--surface)]",
        className,
      )}
      {...props}
    />
  );
}

function CodeBlockWrap({
  className,
  children,
  "aria-label": ariaLabel = "Wrap lines",
  ...props
}: Omit<
  React.ComponentProps<typeof Toggle>,
  "pressed" | "defaultPressed" | "onPressedChange" | "variant"
>) {
  const { wrap, setWrap } = useCodeBlockContext();

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toggle
            data-slot="code-block-wrap"
            size="icon-xs"
            variant="ghost"
            aria-label={ariaLabel}
            pressed={wrap}
            onPressedChange={setWrap}
            className={frameActionVariants({
              className: cn("data-pressed:text-fg", floatingButtonClassName, className),
            })}
            {...props}
          />
        }
      >
        {children ?? <TextWrapIcon />}
      </TooltipTrigger>
      <TooltipContent>{ariaLabel}</TooltipContent>
    </Tooltip>
  );
}

function CodeBlockDownload({
  filename,
  mimeType = "text/plain",
  className,
  children,
  onClick,
  "aria-label": ariaLabel = "Download file",
  ...props
}: React.ComponentProps<typeof FrameAction> & {
  /** The name of the file to save, such as `route.ts`. */
  filename: string;
  /** The file's MIME type. */
  mimeType?: string;
}) {
  const { code } = useCodeBlockContext();

  const download: React.ComponentProps<typeof FrameAction>["onClick"] = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const url = URL.createObjectURL(new Blob([code], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <FrameAction
            data-slot="code-block-download"
            aria-label={ariaLabel}
            onClick={download}
            className={cn(floatingButtonClassName, className)}
            {...props}
          />
        }
      >
        {children ?? <DownloadIcon />}
      </TooltipTrigger>
      <TooltipContent>{ariaLabel}</TooltipContent>
    </Tooltip>
  );
}

function CodeBlockCopy({
  className,
  "aria-label": ariaLabel = "Copy code",
  ...props
}: Omit<CopyButtonProps, "value">) {
  const { code } = useCodeBlockContext();
  return (
    <CopyButton
      data-slot="code-block-copy"
      size="icon-xs"
      value={code}
      aria-label={ariaLabel}
      render={<FrameAction />}
      className={cn(floatingButtonClassName, className)}
      {...props}
    />
  );
}

export {
  CodeBlockRoot,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockWrap,
  CodeBlockDownload,
  CodeBlockCopy,
  type CodeBlockChangeEventDetails,
};
