import { forwardRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useQuality } from "@/hooks/useQuality";

interface Props {
  children: ReactNode;
  onClick: () => void;
  /** `primary` is the story's forward action; `ghost` is a quiet alternative. */
  variant?: "primary" | "ghost";
  /**
   * Buttons that are faded out must also be disabled. An invisible control
   * that is still in the tab order is a trap for keyboard and screen-reader
   * users — they can reach and activate something nobody can see.
   */
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

/**
 * The one button style in the experience.
 *
 * Depth comes from a real inner highlight and a lit rim rather than a drop
 * shadow, and the press has weight: it sinks, the rim brightens, and the halo
 * behind it swells. Touch targets stay ≥ 44 px on every breakpoint.
 */
export const LuminousButton = forwardRef<HTMLButtonElement, Props>(function LuminousButton(
  { children, onClick, variant = "primary", disabled = false, className = "", ...rest },
  ref,
) {
  const { reducedMotion, hasHover } = useQuality();
  const isPrimary = variant === "primary";

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-hidden={disabled || undefined}
      className={`group relative isolate inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 py-3 text-[length:var(--text-sm)] font-medium tracking-[0.14em] uppercase transition-colors duration-300 ${
        isPrimary ? "text-[var(--white)]" : "text-[rgb(var(--rgb-ice)/0.6)] hover:text-[var(--ice)]"
      } ${className}`}
      whileHover={hasHover && !reducedMotion && !disabled ? { y: -2 } : undefined}
      whileTap={reducedMotion || disabled ? undefined : { y: 1, scale: 0.985 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      {...rest}
    >
      {isPrimary && (
        <>
          {/* Halo — lives behind the button and breathes on hover. */}
          <span
            aria-hidden="true"
            className="absolute -inset-6 -z-10 rounded-full opacity-45 blur-2xl transition-opacity duration-500 group-hover:opacity-80"
            style={{
              background:
                "radial-gradient(circle, rgba(var(--rgb-glow) / 0.55) 0%, rgba(var(--rgb-electric) / 0.3) 45%, transparent 72%)",
            }}
          />
          {/* Body: a lit surface, not a flat fill. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-full"
            style={{
              background:
                "linear-gradient(180deg, rgba(56,189,248,0.22) 0%, rgba(37,99,235,0.42) 48%, rgba(11,61,145,0.55) 100%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.42), inset 0 -8px 22px rgba(1,3,10,0.55), 0 12px 34px -14px rgba(37,99,235,0.85)",
            }}
          />
          {/* Rim light that sharpens on hover. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-full border border-[rgb(var(--rgb-glow)/0.42)] transition-colors duration-500 group-hover:border-[rgb(var(--rgb-glow)/0.85)]"
          />
        </>
      )}

      {!isPrimary && (
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-full border border-[rgb(var(--rgb-ice)/0.14)] transition-colors duration-500 group-hover:border-[rgb(var(--rgb-ice)/0.34)]"
        />
      )}

      {children}
    </motion.button>
  );
});
