# Third-party notices

This project was written from scratch, but two open-source birthday projects
were studied closely while building it and one contributed a directly adapted
algorithm. Both are MIT-licensed, and both licences are reproduced in full
below.

---

## 1. Birthday Bloom — naborajs/birthday-bloom

- Repository: <https://github.com/naborajs/birthday-bloom>
- Licence: MIT © 2026 NABORAJ SARKAR

### What was adapted

**`src/effects/Fireworks.tsx` — substantially derived.**
The particle model in Birthday Bloom's `PremiumFireworks.tsx` (a rising *shell*
that carries a fading position trail, bursting into gravity-and-drag *sparks*,
plus a radial-gradient *flash* at the burst point, all drawn with the
`"lighter"` composite operation and a per-frame translucent fade to leave light
trails) is the structure this file follows.

Changes made here: the palette is this project's blue instead of a multi-hue
one; launch counts, spark counts and DPR are driven by a device quality tier;
the run terminates deterministically so the celebration can decay into the next
scene instead of looping; and the per-frame fade uses `destination-out` rather
than painting translucent black, so the canvas stays genuinely transparent over
the ambient background.

**Patterns studied and re-implemented independently** (no code copied):

| Birthday Bloom source | What was learned | Where it shows up here |
|---|---|---|
| `CinematicIntro.tsx` | Timer-registry cleanup, `AnimatePresence` scene switching, staged reveal pacing | `src/hooks/useTimers.ts`, `src/app/Experience.tsx` |
| `Cake3D.tsx` | React Three Fiber cake construction, `Float` + `ContactShadows` + `OrbitControls` staging, two-cone additive flame with `useFrame` flicker | `src/components/Cake3D/*` |
| `PhotoGallery.tsx` | `useMotionValue` + `useSpring` + `useTransform` pointer tilt with a perspective wrapper | `src/components/MemoryCard.tsx` |
| `SoundManager.tsx` | Lazy audio init behind a user gesture, rAF volume fades, cleanup | `src/lib/audioEngine.ts` |
| `Confetti.tsx` | `canvas-confetti` burst composition and mobile particle scaling | `src/effects/useConfetti.ts` |
| `useBirthdayStore.ts` | Zustand as a small scene store | `src/app/experienceMachine.ts` |

No content from Birthday Bloom is reused: no copy, no names, no photographs,
no captions, no theme presets, and none of its configuration UI.

### MIT licence — Birthday Bloom

```
MIT License

Copyright (c) 2026 NABORAJ SARKAR

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 2. Happy Birthday — patrick-paul/happybirthday

- Repository: <https://github.com/patrick-paul/happybirthday>
- Licence: MIT © 2022 Patrick Paul

### What was adapted

**Candle blowing — behaviour studied, then deliberately simplified.**
Patrick's `script/index.js` established the shape this project's candle moment
originally took: request the microphone only from an explicit user action, build
an `AnalyserNode` over a `MediaStreamAudioSourceNode`, poll it on
`requestAnimationFrame`, extinguish the candles on a stagger when the signal
crosses a threshold, and release `stream.getTracks()` immediately afterwards.
His most important idea — that a click fallback must always exist so a denied
permission never blocks the experience — is the one that survived.

This version has **no microphone at all**. An earlier build here did implement
detection (ambient calibration, a low-frequency-energy test and a sustain
window, rather than his fixed `average > 35` threshold), and it worked; it was
removed because a permission prompt in the middle of a surprise is a speed bump,
and a single tap works on every device and browser the first time. What replaced
it is a gust of wind sweeping the screen and the flames going out in that
direction — his staggered extinguish, driven by a button instead of a breath.

**Also studied:** the GSAP timeline structure in `animationTimeline()`, and the
`createFirework` / `startConfetti` DOM-node approach — the latter was
*deliberately not* adopted, since spawning and removing hundreds of DOM nodes on
`setInterval` costs far more than a single canvas.

No content from this project is reused: no copy, no names, no images, no music.

### MIT licence — Happy Birthday

```
MIT License

Copyright (c) 2022 Patrick Paul

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 3. Runtime dependencies

Bundled into the shipped site, all permissive licences:

| Package | Licence |
|---|---|
| react, react-dom | MIT |
| three | MIT |
| @react-three/fiber, @react-three/drei | MIT |
| framer-motion | MIT |
| gsap (standard/core) | Standard "No Charge" GreenSock licence — free for this use |
| zustand | MIT |
| canvas-confetti | ISC |
| @fontsource/allura (Allura) | SIL Open Font License 1.1 |
| @fontsource-variable/manrope (Manrope) | SIL Open Font License 1.1 |
| @fontsource/cormorant-garamond (Cormorant Garamond) | SIL Open Font License 1.1 |

Fonts are self-hosted through Fontsource.

## 4. Assets

Every visual asset in this project is generated: the favicon and the social
preview are hand-written SVG, the cake is built from three.js primitives, and
the smoke puff is drawn to a canvas at runtime. All interface sound effects are
synthesised with the Web Audio API. No stock images or photographs of people are
included.

Background music for the personalised birthday version:

- **Gentle Theme** — PeriTune.
- Source mirror: Wikimedia Commons, file `Gentle Theme` (Ogg Opus).
- Licence: Creative Commons Attribution 3.0 Unported (CC BY 3.0).
- Original author attribution: PeriTune.
- The audio is streamed at runtime from `upload.wikimedia.org`; it is not bundled
  into the repository. If the remote file is unavailable, the experience falls
  back silently to the procedural sound design.
