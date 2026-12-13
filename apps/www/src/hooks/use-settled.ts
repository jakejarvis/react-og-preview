import * as React from "react";

type UseSettledOptions = {
  /**
   * Whether the hook can settle. Keep it `false` to wait for something first, such as an element
   * being measured.
   * @default true
   */
  enabled?: boolean;
};

function useSettled({ enabled = true }: UseSettledOptions = {}): boolean {
  const [settled, setSettled] = React.useState(false);
  React.useEffect(() => {
    if (!enabled || settled) return undefined;
    const frames = { current: 0 };
    frames.current = requestAnimationFrame(() => {
      frames.current = requestAnimationFrame(() => setSettled(true));
    });
    return () => cancelAnimationFrame(frames.current);
  }, [enabled, settled]);
  return settled;
}

export { useSettled, type UseSettledOptions };
