import { useCallback, useEffect, useRef, useState } from "react";

export interface Size {
  width: number;
  height: number;
}

/**
 * Tracks an element's rendered size.
 *
 * Needed wherever SVG has to share a coordinate space with percentage-
 * positioned DOM: a stretched `viewBox` keeps the two aligned but silently
 * breaks anything that depends on real path lengths, so the honest fix is to
 * draw in pixels and measure.
 */
export function useElementSize<T extends HTMLElement>() {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect();
    if (!node) return;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize((current) =>
        // Sub-pixel churn would re-render on every scroll frame.
        Math.abs(current.width - rect.width) < 0.5 && Math.abs(current.height - rect.height) < 0.5
          ? current
          : { width: rect.width, height: rect.height },
      );
    };

    measure();
    observer.current = new ResizeObserver(measure);
    observer.current.observe(node);
  }, []);

  useEffect(() => () => observer.current?.disconnect(), []);

  return { ref, size };
}
