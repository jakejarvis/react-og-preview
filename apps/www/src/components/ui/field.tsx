"use client";

import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { Form as FormPrimitive } from "@base-ui/react/form";
import { useLabelableContext } from "@base-ui/react/internals/labelable-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as React from "react";

import { cn, cva, type VariantProps } from "@/lib/utils";

function Form<Values extends Record<string, unknown> = Record<string, unknown>>({
  className,
  ...props
}: FormPrimitive.Props<Values>) {
  return (
    <FormPrimitive<Values>
      data-slot="form"
      className={cn("flex w-full flex-col gap-6", className)}
      {...props}
    />
  );
}

type FormActions = FormPrimitive.Actions;

type FieldActions = FieldPrimitive.Root.Actions;

type FieldValidityState = FieldPrimitive.Validity.State;

function FieldSet({ className, ...props }: FieldsetPrimitive.Root.Props) {
  return (
    <FieldsetPrimitive.Root
      data-slot="field-set"
      className={cn("flex min-w-0 flex-col gap-4", className)}
      {...props}
    />
  );
}

function FieldLegend({ className, ...props }: FieldsetPrimitive.Legend.Props) {
  return (
    <FieldsetPrimitive.Legend
      render={<legend />}
      data-slot="field-legend"
      className={cn(
        "mb-4 text-md leading-5 font-medium text-fg select-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "group/field-group @container/field-group flex w-full flex-col gap-4 *:data-[slot=field-group]:gap-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "field-group" },
  });
}

const FieldScope = React.createContext(false);
const FieldInvalid = React.createContext(false);
const FieldLayout = React.createContext<Required<VariantProps<typeof fieldLabelVariants>>>({
  orientation: "vertical",
  variant: "default",
});

function useInField() {
  return React.useContext(FieldScope);
}

const fieldlessState: FieldPrimitive.Root.State = {
  disabled: false,
  touched: false,
  dirty: false,
  valid: null,
  filled: false,
  focused: false,
};

const errorState: FieldPrimitive.Error.State = { ...fieldlessState, transitionStatus: undefined };

function resolveClassName<State>(
  className: string | ((state: State) => string | undefined) | undefined,
  state: State,
) {
  return typeof className === "function" ? className(state) : className;
}

function resolveStyle<State>(
  style: React.CSSProperties | ((state: State) => React.CSSProperties | undefined) | undefined,
  state: State,
) {
  return typeof style === "function" ? style(state) : style;
}

const fieldVariants = cva({
  base: "group/field flex w-full min-w-0 gap-2 data-invalid:text-danger-text",
  variants: {
    orientation: {
      vertical: "flex-col items-start *:not-data-[slot=field-item]:w-full [&>.sr-only]:w-auto",
      horizontal:
        "items-center has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]:first-child]:items-center has-[>[data-slot=field-content]:first-child]:justify-between has-[>[data-slot=field-content]:first-child]:gap-4 *:data-[slot=field-label]:flex-auto",
      responsive:
        "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:justify-between @md/field-group:gap-4 @md/field-group:*:w-auto @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto",
    },
    variant: {
      default: null,
      card: "relative items-start gap-3 rounded-md bg-fill-subtle tintable p-3 inset-ring-[0.5px] inset-ring-line-subtle transition-[--tint] duration-feedback ease-out hover:not-has-data-disabled:not-has-data-readonly:tint-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:**:focus-visible:outline-transparent has-[:is([data-slot=checkbox],[data-slot=radio])[data-checked]]:bg-brand-subtle has-[:is([data-slot=checkbox],[data-slot=radio])[data-checked]]:inset-ring-brand/50 forced-colors:border forced-colors:has-[:is([data-slot=checkbox],[data-slot=radio])[data-checked]]:border-[Highlight]",
      row: "relative items-start gap-3 tintable p-3 transition-[--tint] duration-feedback ease-out before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:border-t-[0.5px] before:border-line-subtle first:rounded-t-md first:before:border-t-0 last:rounded-b-md hover:not-has-data-disabled:not-has-data-readonly:tint-hover has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring has-focus-visible:**:focus-visible:outline-transparent has-[:is([data-slot=checkbox],[data-slot=radio])[data-checked]]:bg-brand-subtle",
    },
  },
});

function Field({
  className,
  orientation = "vertical",
  invalid,
  children,
  ...props
}: FieldPrimitive.Root.Props & Pick<VariantProps<typeof fieldVariants>, "orientation">) {
  const layout = React.useMemo(
    (): React.ContextType<typeof FieldLayout> => ({ orientation, variant: "default" }),
    [orientation],
  );
  return (
    <FieldPrimitive.Root
      // Groups the control with its label and description. A <fieldset> would bring its own
      // semantics and browser styling, which a single field doesn't need.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="group"
      data-slot="field"
      data-orientation={orientation}
      invalid={invalid}
      className={fieldVariants({ orientation, className })}
      {...props}
    >
      <FieldScope value>
        <FieldLayout value={layout}>
          <FieldInvalid value={invalid === true}>{children}</FieldInvalid>
        </FieldLayout>
      </FieldScope>
    </FieldPrimitive.Root>
  );
}

const FieldItemGroupScope = React.createContext(false);

function FieldItemGroup({ className, render, ...props }: useRender.ComponentProps<"div">) {
  const group = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "relative flex w-full flex-col rounded-md bg-fill-subtle after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring-[0.5px] after:inset-ring-line-subtle data-invalid:after:inset-ring-danger-text forced-colors:border",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "field-item-group" },
  });
  return <FieldItemGroupScope value>{group}</FieldItemGroupScope>;
}

function FieldItem({
  className,
  variant = "default",
  children,
  ...props
}: FieldPrimitive.Item.Props & {
  /** `card` frames the row as a card a user can press anywhere on. In a `FieldItemGroup`, the row is one of the group's rows instead. */
  variant?: Exclude<VariantProps<typeof fieldVariants>["variant"], "row">;
}) {
  const Item = React.useContext(FieldScope) ? FieldPrimitive.Item : FieldPrimitive.Root;
  const row = React.useContext(FieldItemGroupScope);
  const resolved = row ? "row" : variant;
  const layout = React.useMemo(
    (): React.ContextType<typeof FieldLayout> => ({ orientation: "horizontal", variant: resolved }),
    [resolved],
  );
  return (
    <Item
      data-slot="field-item"
      data-orientation="horizontal"
      data-variant={resolved}
      className={fieldVariants({ orientation: "horizontal", variant: resolved, className })}
      {...props}
    >
      <FieldScope value>
        <FieldLayout value={layout}>
          <FieldItemGroupScope value={false}>{children}</FieldItemGroupScope>
        </FieldLayout>
      </FieldScope>
    </Item>
  );
}

function FieldContent({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      { className: cn("group/field-content flex min-w-0 flex-1 flex-col gap-0.5", className) },
      props,
    ),
    render,
    state: { slot: "field-content" },
  });
}

const fieldLabelVariants = cva({
  base: "group/field-label peer/field-label flex min-h-4 w-fit items-center gap-1 text-sm leading-4 font-medium text-fg select-none data-disabled:opacity-50 [&>svg]:size-4 [&>svg]:text-fg-dim",
  variants: {
    orientation: {
      vertical: null,
      horizontal: "leading-5",
      responsive: "leading-5",
    },
    variant: {
      default: null,
      card: "after:absolute after:inset-0",
      row: "after:absolute after:inset-0",
    },
  },
});

function FieldLabel({
  className,
  style,
  nativeLabel,
  render,
  optional,
  id,
  children,
  ...props
}: FieldPrimitive.Label.Props & {
  /** Marks the field as one users can leave empty. `true` adds “(optional)” after the label, and any other content is added in its place, such as the same word in another language. */
  optional?: React.ReactNode;
}) {
  const content =
    optional === undefined || optional === null || optional === false ? (
      children
    ) : (
      <>
        {children}{" "}
        <span data-slot="field-label-optional" className="font-normal text-fg-muted">
          {optional === true ? "(optional)" : optional}
        </span>
      </>
    );
  const { controlId } = useLabelableContext();
  const { orientation, variant } = React.use(FieldLayout);
  return (
    <FieldPrimitive.Label
      id={id ?? (controlId ? `${controlId}-label` : undefined)}
      nativeLabel={nativeLabel}
      data-slot="field-label"
      className={(state) =>
        fieldLabelVariants({ orientation, variant, className: resolveClassName(className, state) })
      }
      style={style}
      render={render}
      {...props}
    >
      {content}
    </FieldPrimitive.Label>
  );
}

function FieldControl(
  props: Omit<FieldPrimitive.Control.Props, "ref"> & { ref?: React.Ref<HTMLElement> },
) {
  return <FieldPrimitive.Control data-slot="field-control" {...props} />;
}

const fieldDescriptionVariants = cva({
  base: [
    "text-start text-sm leading-5 font-normal text-fg-muted group-has-[>[data-disabled]]/field:not-in-data-[slot=field-label]:opacity-50 group-data-disabled/field:not-in-data-[slot=field-label]:opacity-50 [[data-slot=field-legend]+&]:-mt-3.5 [[data-slot=field-set][data-disabled]>&]:opacity-50",
    "[&_a]:relative [&_a]:rounded-xs [&_a]:font-medium [&_a]:underline [&_a]:decoration-line-strong [&_a]:decoration-[0.5px] [&_a]:underline-offset-2 [&_a]:hover:text-fg [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring",
  ],
  variants: {
    stacked: {
      true: "-mt-1",
      false: null,
    },
  },
});

function useStacked() {
  const inField = React.useContext(FieldScope);
  const { orientation } = React.use(FieldLayout);
  return inField && orientation === "vertical";
}

function FieldDescription({
  className,
  style,
  render,
  ...props
}: FieldPrimitive.Description.Props) {
  const inField = React.useContext(FieldScope);
  const stacked = useStacked();
  const classes = (state: FieldPrimitive.Description.State) =>
    fieldDescriptionVariants({ stacked, className: resolveClassName(className, state) });
  const description = useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      { className: classes(fieldlessState), style: resolveStyle(style, fieldlessState) },
      props,
    ),
    render,
    state: { ...fieldlessState, slot: "field-description" },
    enabled: !inField,
  });

  return (
    description ?? (
      <FieldPrimitive.Description
        data-slot="field-description"
        className={classes}
        style={style}
        render={render}
        {...props}
      />
    )
  );
}

const fieldErrorVariants = cva({
  base: "text-sm leading-5 font-normal text-danger-text transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 [&_ul]:ms-4 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1",
  variants: {
    stacked: {
      true: "-mt-1",
      false: null,
    },
  },
});

function FieldError({
  className,
  style,
  children,
  errors,
  match,
  render,
  ...props
}: FieldPrimitive.Error.Props & {
  /** Messages to show, such as the errors a form library returns, as strings or `{ message }` objects. Takes the place of `children`. */
  errors?: ReadonlyArray<string | { message?: string } | null | undefined>;
}) {
  const content = React.useMemo(() => {
    if (children) {
      return children;
    }

    const messages = [
      ...new Set(
        errors
          ?.map((error) => (typeof error === "string" ? error : error?.message))
          .filter(Boolean),
      ),
    ];

    if (messages.length === 0) {
      return null;
    }

    if (messages.length === 1) {
      return messages[0];
    }

    return (
      <ul>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    );
  }, [children, errors]);

  const inField = React.useContext(FieldScope);
  const stacked = useStacked();
  const invalid = React.useContext(FieldInvalid);
  const forceShown = errors ? Boolean(content) : Boolean(children) && invalid;
  const error = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        role: "alert",
        className: fieldErrorVariants({
          stacked,
          className: resolveClassName(className, errorState),
        }),
        style: resolveStyle(style, errorState),
        children: content,
      },
      props,
    ),
    render,
    state: { ...errorState, slot: "field-error" },
    enabled: !inField && Boolean(content),
  });

  if ((errors || !inField) && !content) {
    return null;
  }

  return (
    error ?? (
      <FieldPrimitive.Error
        role="alert"
        data-slot="field-error"
        match={match ?? (forceShown || undefined)}
        className={(state) =>
          fieldErrorVariants({ stacked, className: resolveClassName(className, state) })
        }
        style={style}
        render={render}
        {...(content ? { children: content } : {})}
        {...props}
      />
    )
  );
}

function FieldValidity(props: FieldPrimitive.Validity.Props) {
  return <FieldPrimitive.Validity {...props} />;
}

export {
  Form,
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldItemGroup,
  FieldItem,
  FieldLegend,
  FieldSet,
  FieldContent,
  FieldControl,
  FieldValidity,
  useInField,
  type FormActions,
  type FieldActions,
  type FieldValidityState,
};
