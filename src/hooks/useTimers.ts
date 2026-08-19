import { useCallback, useEffect, useRef } from "react";

/**
 * Timeout bookkeeping for scenes that run a scripted sequence.
 *
 * Every scene in this experience schedules a handful of delayed steps; the
 * failure mode we care about is a timer firing after the scene unmounted
 * (React state update on an unmounted tree, or a stale scene advance). This
 * keeps a single registry and clears it on unmount.
 */
export function useTimers() {
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
    return id;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  return { after, clearTimers };
}
