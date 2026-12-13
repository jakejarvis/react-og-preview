import { useFieldRootContext } from "@base-ui/react/internals/field-root-context";
import { useLabelableContext } from "@base-ui/react/internals/labelable-provider";
import * as React from "react";

type FieldTarget = React.RefObject<HTMLElement | null> | HTMLElement | null;

type UseFieldResult = {
  /** The `id` of the field's control, which its label points at, for a part that names the control, such as `aria-controls`. */
  controlId: string | undefined;
  /** The `id`s of the field's description and error, for the control's `aria-describedby`. */
  describedBy: string | undefined;
  /** Whether the field is invalid. */
  invalid: boolean;
  /** Whether the field is disabled. */
  disabled: boolean;
  /** Whether the control has lost focus at least once, or the `Field`'s `touched` prop when it has one. */
  touched: boolean;
  /** Whether the value differs from the one the field started with. */
  dirty: boolean;
  /** Whether the control has focus. */
  focused: boolean;
  /** Whether the field has a value. */
  filled: boolean;
};

type UseFieldLabelsOptions = {
  /**
   * Returns the control's labels, such as a hidden input's `labels`, for a field without a
   * `FieldLabel`. It's called as the control renders, and again whenever a label, `for` or `id`
   * inside the field changes. Without it, the hook reads the labels of `target` itself, when `target` is an
   * element that can have labels.
   */
  labels?: () => Iterable<HTMLLabelElement> | ArrayLike<HTMLLabelElement> | null | undefined;
  /**
   * Whether to watch the labels. While it's `false`, the hook returns `undefined`, such as when the
   * control has an `aria-label`.
   * @default true
   */
  enabled?: boolean;
};

type UseFieldLabelsResult = {
  /** The `id`s of the labels, separated by spaces, for the control's `aria-labelledby`, or `undefined` when there are none. */
  labelledBy: string | undefined;
};

type UseFieldControlIdOptions = {
  /** The `id` to give the `FieldControl` when another control already has the field's. Without it, one is generated. */
  id?: string;
};

type UseFieldControlIdResult = {
  /** The `id` for the `FieldControl`: `undefined` while it can keep the field's, or its own once another control in the field has that. */
  id: string | undefined;
};

const FIELD = "[data-slot=field],[data-slot=field-item]";

function noop() {}

function subscribeToNothing() {
  return noop;
}

function nodeOf(target: FieldTarget) {
  return target && "current" in target ? target.current : target;
}

function closestField(target: FieldTarget) {
  return nodeOf(target)?.closest(FIELD) ?? null;
}

function ownLabels(target: FieldTarget) {
  const node = nodeOf(target);
  if (!node || !("labels" in node) || !(node.labels instanceof NodeList)) return null;
  return Array.from(node.labels).filter((label) => label instanceof HTMLLabelElement);
}

function useField(): UseFieldResult {
  const { controlId: rawControlId, getDescriptionProps } = useLabelableContext();
  const { state } = useFieldRootContext();
  const controlId = rawControlId ?? undefined;
  const describedBy = getDescriptionProps({})["aria-describedby"];
  const invalid = state.valid === false;
  const { disabled, touched, dirty, focused, filled } = state;
  return React.useMemo(
    () => ({ controlId, describedBy, invalid, disabled, touched, dirty, focused, filled }),
    [controlId, describedBy, invalid, disabled, touched, dirty, focused, filled],
  );
}

function useFieldLabels(
  target: FieldTarget,
  { labels, enabled = true }: UseFieldLabelsOptions = {},
): UseFieldLabelsResult {
  const { controlId, labelId } = useLabelableContext();
  const prefix = React.useId();
  const hydrated = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const predicted = !hydrated && controlId ? `${controlId}-label` : undefined;
  const fallback = enabled && !labelId;

  const found = () => (fallback ? Array.from((labels ? labels() : ownLabels(target)) ?? []) : []);
  const idOf = (label: HTMLLabelElement, index: number) => label.id || `${prefix}-label-${index}`;

  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const field = fallback ? closestField(target) : null;
      if (!field) return noop;
      const observer = new MutationObserver(onChange);
      observer.observe(field, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["for", "id"],
      });
      return () => observer.disconnect();
    },
    [target, fallback],
  );
  const ids = React.useSyncExternalStore(
    subscribe,
    () => found().map(idOf).join(" ") || undefined,
    () => undefined,
  );

  React.useLayoutEffect(() => {
    found().forEach((label, index) => {
      if (!label.id) label.id = idOf(label, index);
    });
  });

  return { labelledBy: enabled ? (labelId ?? ids ?? predicted) : undefined };
}

function useFieldControlId(
  target: FieldTarget,
  { id }: UseFieldControlIdOptions = {},
): UseFieldControlIdResult {
  const { controlId } = useLabelableContext();
  const generated = React.useId();
  const shared = React.useSyncExternalStore(
    subscribeToNothing,
    () => {
      const node = nodeOf(target);
      const holder = controlId ? node?.ownerDocument.getElementById(controlId) : null;
      return !!holder && holder !== node;
    },
    () => false,
  );
  return { id: shared ? (id ?? generated) : undefined };
}

export {
  useFieldControlId,
  useFieldLabels,
  useField,
  type FieldTarget,
  type UseFieldControlIdOptions,
  type UseFieldControlIdResult,
  type UseFieldLabelsOptions,
  type UseFieldLabelsResult,
  type UseFieldResult,
};
