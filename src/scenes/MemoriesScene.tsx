import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { SceneShell } from "@/components/SceneShell";
import { MemoryCard } from "@/components/MemoryCard";
import { ConstellationNode } from "@/components/ConstellationNode";
import { StarDust } from "@/components/StarDust";
import { LuminousButton } from "@/components/LuminousButton";
import { experienceConfig } from "@/config/experience";
import { useExperience } from "@/app/experienceMachine";
import { useExperienceAudio } from "@/hooks/useExperienceAudio";
import { usePointerParallax, haptic } from "@/hooks/usePointerParallax";
import { useQuality } from "@/hooks/useQuality";
import { useTimers } from "@/hooks/useTimers";
import { useElementSize } from "@/hooks/useElementSize";

const { memories, copy } = experienceConfig;

/**
 * Node layout, normalised to the constellation box.
 *
 * Hand-placed, and deliberately not symmetrical — real asterisms are lopsided.
 * `magnitude` gives the shape a hierarchy: two bright anchor stars, the rest
 * fainter, which is what makes the eye read a figure instead of a polygon.
 */
const LAYOUT = [
  { x: 0.17, y: 0.26, depth: 0.55, magnitude: 0.55 },
  { x: 0.45, y: 0.09, depth: 1, magnitude: 1 },
  { x: 0.8, y: 0.25, depth: 0.4, magnitude: 0.34 },
  { x: 0.85, y: 0.65, depth: 0.85, magnitude: 0.72 },
  { x: 0.5, y: 0.85, depth: 0.62, magnitude: 0.92 },
  { x: 0.15, y: 0.67, depth: 0.95, magnitude: 0.45 },
  { x: 0.61, y: 0.46, depth: 0.72, magnitude: 0.6 },
];

/** Golden-angle fallback so the scene survives any `memories` length. */
function positionFor(index: number, total: number) {
  if (index < LAYOUT.length) return LAYOUT[index];
  const angle = index * 2.39996;
  const radius = 0.16 + 0.3 * Math.sqrt(index / Math.max(1, total));
  return {
    x: 0.5 + Math.cos(angle) * radius,
    y: 0.5 + Math.sin(angle) * radius * 0.9,
    depth: 0.4 + ((index * 37) % 60) / 100,
    magnitude: 0.35 + ((index * 23) % 60) / 100,
  };
}

/** Nobody gets stranded if a star is missed. */
const UNLOCK_FALLBACK_MS = 20000;

/**
 * A constellation of feelings, in place of a photo gallery.
 *
 * There are no photographs in this version, and the scene is built so that
 * reads as a choice rather than a gap: each memory is a star in a real sky —
 * hundreds of faint ones behind, a nebula further back still — joined into a
 * figure whose lines carry a slow pulse of light. Visiting every star is what
 * opens the way forward.
 */
export function MemoriesScene() {
  const nextScene = useExperience((s) => s.nextScene);
  const { play } = useExperienceAudio();
  const quality = useQuality();
  const { after } = useTimers();

  const [selected, setSelected] = useState<number | null>(null);
  const [visited, setVisited] = useState<Set<number>>(() => new Set());
  const [canContinue, setCanContinue] = useState(false);

  const parallax = usePointerParallax(!quality.reducedMotion);
  // The lines are drawn in real pixels rather than a stretched viewBox: a
  // non-uniform viewBox keeps the geometry aligned but distorts `pathLength`,
  // so the draw-in animation would stop short of each star.
  const { ref: stageRef, size: stage } = useElementSize<HTMLDivElement>();

  const nodes = useMemo(
    () => memories.map((text, i) => ({ text, ...positionFor(i, memories.length) })),
    [],
  );

  // Chain the stars, then close the loop — that is what makes it a shape.
  const edges = useMemo(() => {
    const list: Array<[number, number]> = [];
    for (let i = 0; i < nodes.length - 1; i += 1) list.push([i, i + 1]);
    if (nodes.length > 2) list.push([nodes.length - 1, 0]);
    return list;
  }, [nodes.length]);

  useEffect(() => {
    after(UNLOCK_FALLBACK_MS, () => setCanContinue(true));
  }, [after]);

  const select = useCallback(
    (index: number) => {
      setSelected(index);
      play("tap");
      haptic(8);
      setVisited((prev) => {
        if (prev.has(index)) return prev;
        const next = new Set(prev);
        next.add(index);
        if (next.size >= nodes.length) setCanContinue(true);
        return next;
      });
    },
    [nodes.length, play],
  );

  return (
    <SceneShell bare>
      <div className="flex h-full w-full flex-col items-center justify-between gap-[var(--stack-md)] px-[var(--gutter)] pb-[calc(var(--safe-bottom)+var(--gutter))] pt-[calc(var(--safe-top)+var(--gutter))]">
        {/* ── Constellation ────────────────────────────────────────────── */}
        <div
          ref={stageRef}
          className="relative w-full max-w-[min(44rem,94vw)] min-h-0 flex-1"
          style={{ minHeight: "clamp(120px, 30vh, 340px)" }}
        >
          {/* Nebula: two very soft clouds of colour, drifting. Depth behind
              the stars is what stops the sky reading as flat black. */}
          <Nebula reducedMotion={quality.reducedMotion} />
          <StarDust />

          {stage.width > 0 && (
            <svg
              className="pointer-events-none absolute inset-0"
              width={stage.width}
              height={stage.height}
              viewBox={`0 0 ${stage.width} ${stage.height}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="constellation-line" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="rgb(125 211 252 / 0.1)" />
                  <stop offset="50%" stopColor="rgb(186 224 252 / 0.42)" />
                  <stop offset="100%" stopColor="rgb(125 211 252 / 0.1)" />
                </linearGradient>
              </defs>

              {edges.map(([a, b], i) => {
                const x1 = nodes[a].x * stage.width;
                const y1 = nodes[a].y * stage.height;
                const x2 = nodes[b].x * stage.width;
                const y2 = nodes[b].y * stage.height;
                const length = Math.hypot(x2 - x1, y2 - y1);

                return (
                  <g key={`${a}-${b}`}>
                    <motion.line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="url(#constellation-line)"
                      strokeWidth={1.2}
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        duration: quality.reducedMotion ? 0.3 : 1.2,
                        delay: quality.reducedMotion ? 0 : 0.4 + i * 0.17,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    />

                    {/* A short glint travelling the line, like light finding
                        its way around the figure. */}
                    {!quality.reducedMotion && (
                      <motion.line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgb(224 242 254 / 0.9)"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        strokeDasharray={`${Math.max(14, length * 0.16)} ${length}`}
                        initial={{ strokeDashoffset: length, opacity: 0 }}
                        animate={{ strokeDashoffset: -length * 0.2, opacity: [0, 0.75, 0] }}
                        transition={{
                          duration: 3.4,
                          delay: 1.6 + i * 0.85,
                          repeat: Infinity,
                          repeatDelay: edges.length * 0.85,
                          ease: "easeInOut",
                        }}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {nodes.map((node, i) => (
            <ConstellationNode
              key={i}
              index={i}
              text={node.text}
              x={node.x}
              y={node.y}
              depth={node.depth}
              magnitude={node.magnitude}
              selected={selected === i}
              dimmed={selected !== null && selected !== i}
              visited={visited.has(i)}
              showLabel={quality.hasHover}
              reducedMotion={quality.reducedMotion}
              parallaxX={parallax.x}
              parallaxY={parallax.y}
              onSelect={select}
            />
          ))}
        </div>

        {/* ── Reading surface ──────────────────────────────────────────── */}
        <div className="flex w-full flex-col items-center gap-[var(--stack-md)]">
          <MemoryCard
            index={selected}
            text={selected === null ? null : nodes[selected].text}
            hint={copy.memoriesHint}
          />

          <div className="flex items-center gap-2" aria-hidden="true">
            {nodes.map((_, i) => (
              <motion.span
                key={i}
                className="block h-[3px] rounded-full"
                animate={{
                  width: visited.has(i) ? 22 : 10,
                  backgroundColor: visited.has(i)
                    ? "rgb(56 189 248 / 0.85)"
                    : "rgb(224 242 254 / 0.18)",
                  boxShadow: visited.has(i)
                    ? "0 0 10px rgb(56 189 248 / 0.7)"
                    : "0 0 0 rgb(56 189 248 / 0)",
                }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              />
            ))}
          </div>

          {/* Kept mounted so the layout never jumps, but genuinely inert until
              every star has been visited. */}
          <motion.div
            initial={false}
            animate={{ opacity: canContinue ? 1 : 0, y: canContinue ? 0 : 10 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ pointerEvents: canContinue ? "auto" : "none" }}
          >
            <LuminousButton variant="ghost" onClick={nextScene} disabled={!canContinue}>
              Seguir
            </LuminousButton>
          </motion.div>
        </div>
      </div>
    </SceneShell>
  );
}

/** Two slow clouds of colour behind the stars. */
function Nebula({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.span
        className="absolute rounded-full"
        style={{
          left: "12%",
          top: "8%",
          width: "62%",
          height: "58%",
          background:
            "radial-gradient(circle, rgba(37,99,235,0.3) 0%, rgba(56,189,248,0.13) 42%, transparent 70%)",
          filter: "blur(28px)",
        }}
        animate={reducedMotion ? {} : { scale: [1, 1.12, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="absolute rounded-full"
        style={{
          right: "6%",
          bottom: "6%",
          width: "56%",
          height: "52%",
          background:
            "radial-gradient(circle, rgba(11,61,145,0.34) 0%, rgba(125,211,252,0.1) 45%, transparent 72%)",
          filter: "blur(34px)",
        }}
        animate={reducedMotion ? {} : { scale: [1.1, 1, 1.1], opacity: [0.6, 0.95, 0.6] }}
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
