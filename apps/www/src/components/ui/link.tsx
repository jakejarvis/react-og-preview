import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { ArrowUpRightIcon } from "@/components/ui/icons";
import { cva, type VariantProps } from "@/lib/utils";

const linkVariants = cva({
  base: "rounded-xs transition-[color,text-decoration-color] duration-feedback ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:text-fg",
  variants: {
    variant: {
      default:
        "text-fg underline decoration-line-strong underline-offset-2 hover:decoration-current",
      muted:
        "font-medium text-fg-muted underline decoration-line-strong decoration-[0.5px] underline-offset-2 hover:text-fg",
      plain: "underline-offset-2 hover:underline",
    },
  },
});

type LinkProps = useRender.ComponentProps<"a"> &
  VariantProps<typeof linkVariants> & {
    /**
     * Opens the link in a new tab and adds `noopener noreferrer` to its `rel`. Defaults to `true`
     * when `href` is an absolute URL, such as `https://example.com`, and `false` otherwise.
     */
    external?: boolean;
    /**
     * Shows an arrow after a link that opens in a new tab.
     */
    externalIcon?: boolean;
    /**
     * The text screen readers announce after a link that opens in a new tab. Pass an empty string
     * to leave it out.
     */
    newTabLabel?: string;
  };

function isAbsoluteUrl(href: string | undefined) {
  return href !== undefined && /^(?:[a-z][a-z\d+\-.]*:)?\/\//i.test(href);
}

function mergeRel(...values: Array<string | undefined>) {
  const tokens = new Map<string, string>();
  for (const token of values.join(" ").split(/\s+/)) {
    if (token && !tokens.has(token.toLowerCase())) {
      tokens.set(token.toLowerCase(), token);
    }
  }
  return [...tokens.values()].join(" ");
}

function withTrailingIcon(children: React.ReactNode, icon: React.ReactNode) {
  const items = React.Children.toArray(children);
  const last = items.at(-1);
  const text = typeof last === "string" || typeof last === "number" ? String(last) : undefined;
  const lastWord = text === undefined ? null : /\S+\s*$/.exec(text);

  if (text === undefined || lastWord === null) {
    return (
      <>
        {items}
        {icon}
      </>
    );
  }

  return (
    <>
      {items.slice(0, -1)}
      {text.slice(0, lastWord.index)}
      <span className="whitespace-nowrap">
        {lastWord[0]}
        {icon}
      </span>
    </>
  );
}

function Link({
  className,
  variant = "default",
  external,
  externalIcon = true,
  newTabLabel = "(opens in a new tab)",
  render,
  children,
  rel,
  ...props
}: LinkProps) {
  const isExternal = external ?? isAbsoluteUrl(props.href);
  const target = props.target ?? (isExternal ? "_blank" : undefined);
  const opensInNewTab = target === "_blank";

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: linkVariants({ variant, className }),
        target,
        rel: isExternal ? mergeRel("noopener noreferrer", rel) : rel,
        children: opensInNewTab ? (
          <>
            {externalIcon
              ? withTrailingIcon(
                  children,
                  <ArrowUpRightIcon
                    data-slot="link-icon"
                    className="pointer-events-none ms-px -me-[0.125em] inline size-[1em] align-[-0.125em]"
                  />,
                )
              : children}
            {newTabLabel ? <span className="sr-only whitespace-pre"> {newTabLabel}</span> : null}
          </>
        ) : (
          children
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "link",
      variant,
      external: opensInNewTab,
    },
  });
}

export { Link, type LinkProps };
