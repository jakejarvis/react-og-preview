import * as React from "react";

type CopyStatus = "idle" | "copied" | "failed";

type UseCopyToClipboardOptions = {
  /**
   * How long the copied or failed status lasts before it resets to `idle`, in milliseconds.
   * @default 2000
   */
  resetAfter?: number;
  /** Called with the text once it's written to the clipboard. */
  onCopy?: (value: string) => void;
  /** Called with the error when the text can't be written to the clipboard, or when its promise rejects. */
  onError?: (error: unknown) => void;
};

type UseCopyToClipboardResult = {
  /**
   * Writes the text to the clipboard. Pass a promise when the text has to load first. The copy still
   * counts as part of the click that started it. Resolves to whether the copy succeeded.
   */
  copy: (text: string | Promise<string>) => Promise<boolean>;
  /** Resets `status` to `idle` immediately and ignores any copy still in progress. */
  reset: () => void;
  /** `copied` or `failed` for `resetAfter` after a copy, and `idle` otherwise. */
  status: CopyStatus;
};

function deepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

function hostFor(focused: Element | null) {
  const trap = focused?.closest("[role=dialog],[role=alertdialog],[role=menu]");
  if (trap) return trap;
  const root = focused?.getRootNode();
  return root instanceof ShadowRoot ? root : document.body;
}

function legacyCopy(value: string) {
  const selection = document.getSelection();
  const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  const focused = deepActiveElement();

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.setAttribute("aria-hidden", "true");
  Object.assign(textarea.style, {
    position: "fixed",
    top: "0",
    left: "-9999px",
    fontSize: "12pt",
    whiteSpace: "pre",
  });
  hostFor(focused).append(textarea);
  textarea.select();
  textarea.setSelectionRange(0, value.length);

  let copied: boolean;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  textarea.remove();
  if (selection && range) {
    selection.removeAllRanges();
    selection.addRange(range);
  }
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  return copied;
}

function writeText(value: string): Promise<void> {
  if (typeof navigator.clipboard?.writeText !== "function") {
    return legacyCopy(value)
      ? Promise.resolve()
      : Promise.reject(new Error("The clipboard isn't available"));
  }
  return navigator.clipboard.writeText(value).catch((error: unknown) => {
    if (!legacyCopy(value)) throw error;
  });
}

async function writeItem(text: Promise<string>) {
  const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
  await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
}

async function writeToClipboard(text: string | Promise<string>) {
  if (typeof text === "string") {
    await writeText(text);
    return text;
  }
  if (typeof ClipboardItem !== "undefined" && typeof navigator.clipboard?.write === "function") {
    const written = await writeItem(text).then(
      () => true,
      () => false,
    );
    if (written) return text;
  }
  const value = await text;
  await writeText(value);
  return value;
}

function useCopyToClipboard({
  resetAfter = 2000,
  onCopy,
  onError,
}: UseCopyToClipboardOptions = {}): UseCopyToClipboardResult {
  const [status, setStatus] = React.useState<CopyStatus>("idle");
  const options = React.useRef({ resetAfter, onCopy, onError });
  const attempt = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useEffect(() => {
    options.current = { resetAfter, onCopy, onError };
  });

  React.useEffect(
    () => () => {
      attempt.current += 1;
      clearTimeout(timer.current);
    },
    [],
  );

  const reset = React.useCallback(() => {
    attempt.current += 1;
    clearTimeout(timer.current);
    setStatus("idle");
  }, []);

  const copy = React.useCallback(async (text: string | Promise<string>) => {
    const id = ++attempt.current;
    let copied = true;
    let value = "";
    let failure: unknown;
    try {
      value = await writeToClipboard(text);
    } catch (error) {
      copied = false;
      failure = error;
    }
    if (id !== attempt.current) return copied;

    setStatus(copied ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), options.current.resetAfter);
    if (copied) options.current.onCopy?.(value);
    else options.current.onError?.(failure);
    return copied;
  }, []);

  return { copy, reset, status };
}

export {
  useCopyToClipboard,
  type CopyStatus,
  type UseCopyToClipboardOptions,
  type UseCopyToClipboardResult,
};
