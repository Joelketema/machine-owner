import { useCallback, useState } from "react";

/**
 * Turns true the first time someone hovers, focuses or taps a control, so the list behind
 * it (e.g. a filter dropdown's options) is only requested when it's about to be used.
 * Spread `handlers` on the control and pass `wanted` as the query's `enabled`.
 */
export const useOnDemand = (initial = false) => {
  const [wanted, setWanted] = useState(initial);
  const want = useCallback(() => setWanted(true), []);
  return { wanted, handlers: { onPointerEnter: want, onFocus: want, onPointerDown: want } };
};
