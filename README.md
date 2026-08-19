# Para Julia ✨

Una experiencia web interactiva de cumpleaños. No es una página normal: es una
historia corta que se recorre escena por escena, hecha para abrirse desde un
link en el teléfono.

---

# ✍️ ESCRIBIR LA CARTA (empieza aquí)

**Haz clic en este enlace. Se abre el editor de GitHub directamente:**

### 👉 [**ABRIR EL ARCHIVO PARA ESCRIBIR LA CARTA**](https://github.com/M1gu3hb/HBDJ/edit/main/src/config/experience.ts)

Cuando se abra, **baja hasta que veas esto** (está cerca del final, alrededor de la línea 72):

```ts
  letter: {
    heading: "Para Julia",
    body: [
      "[ESCRIBE AQUÍ EL PRIMER PÁRRAFO]",
      "[ESCRIBE AQUÍ EL SEGUNDO PÁRRAFO]",
      "[ESCRIBE AQUÍ EL TERCER PÁRRAFO]",
    ],
    signature: "[FIRMA]",
  },
```

**Reemplaza el texto que está entre comillas.** Nada más. Así:

```ts
  letter: {
    heading: "Para Julia",
    body: [
      "Aquí va lo que le quieras decir.",
      "Aquí el segundo párrafo.",
      "Y aquí el tercero.",
    ],
    signature: "Miguel",
  },
```

## ⚠️ Las 4 reglas (si las respetas, no se puede romper)

| ✅ SÍ | ❌ NO |
|---|---|
| Escribe **dentro** de las comillas `" "` | No borres las comillas |
| Deja la **coma** `,` al final de cada línea | No borres las comas |
| Deja los corchetes `[` y `]` como están | No borres los corchetes |
| Usa `'` en lugar de `"` dentro del texto | No uses `"` dentro del texto |

**Ejemplo del error más común:**

```ts
❌ "Ella dijo "hola" y me reí."     ← rompe la página
✅ "Ella dijo 'hola' y me reí."     ← correcto
```

## ¿Quieres más o menos párrafos?

Agrega o quita líneas. **Cada línea es un párrafo.** Puedes poner los que
quieras — si el texto es largo, la carta hace scroll sola por dentro.

```ts
    body: [
      "Párrafo uno.",
      "Párrafo dos.",
      "Párrafo tres.",
      "Párrafo cuatro.",
      "Párrafo cinco.",
    ],
```

## Para guardar

1. Baja hasta el final de la página de GitHub
2. Botón verde **"Commit changes"**
3. Otra vez **"Commit changes"** en la ventanita
4. **Espera 1–2 minutos.** Vercel actualiza la página solo.

> Si algo sale mal, en GitHub puedes ver el historial y volver atrás. No se
> pierde nada.

---

# 🎨 Cambiar otras cosas

Todo está en el **mismo archivo**:
👉 [`src/config/experience.ts`](https://github.com/M1gu3hb/HBDJ/edit/main/src/config/experience.ts)

| Qué | Dónde (dentro del archivo) |
|---|---|
| El nombre | `recipient.name` |
| Los textos de cada pantalla | `copy` |
| Las frases de las estrellas | `memories` |
| La carta | `letter` |
| Número de velas | `cake.candleCount` |
| Activar la música | `music.enabled` |

### Las frases de las estrellas

```ts
  memories: [
    "Por todas las risas.",
    "Por todas las conversaciones.",
    "Por estar.",
    "Por todo el caos compartido.",
    "Y por todo lo que todavía falta.",
  ],
```

Cada frase es una estrella de la constelación. **Entre 3 y 7 funciona mejor.**
Mismas reglas: comillas, comas, corchetes.

### La música

Está apagada. Para ponerla:

1. Sube tu canción a la carpeta [`public/audio/`](https://github.com/M1gu3hb/HBDJ/tree/main/public/audio) con el nombre exacto **`theme.mp3`**
   (en GitHub: botón **Add file → Upload files**)
2. En el archivo de config cambia **una palabra**:

```ts
  music: {
    enabled: true,        // <- estaba en false
```

Sin canción también funciona todo: los sonidos de la interfaz se generan solos
en el navegador.

> Usa solo música que tengas derecho a usar.

---

# La historia

```
BOOT → GATE → INTRO → MEMORIES → GIFT → WISH → CAKE
                                                 ↓
        FINALE ← LETTER ← CELEBRATION ←──────────┘
```

Cada escena ocupa la pantalla completa (`100dvh`, sin scroll) y se monta y
desmonta con estado, no con navegación. La curva es deliberada: intriga →
descubrimiento → juego → anticipación → deseo → celebración → calma → carta →
cierre cálido.

**El momento del pastel:** se toca el botón (o el pastel), una ráfaga de viento
barre la pantalla, las velas se apagan de izquierda a derecha siguiendo esa
ráfaga, sube el humo, hay un silencio — y entonces el deseo despega del pastel
en forma de fuegos artificiales. No hay micrófono ni permisos: un toque y ya.

---

# Para desarrolladores

## Stack

React 18 · TypeScript · Vite 6 · Framer Motion · GSAP · React Three Fiber ·
Tailwind CSS · Web Audio API · Zustand

Sin backend, sin base de datos, sin login, sin analytics, sin cookies.

## Comandos

```bash
npm install
```

```bash
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck + build de producción a `dist/` |
| `npm run preview` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Solo TypeScript |

## Estructura

```
src/
├── app/
│   ├── Experience.tsx          El escenario: fondo persistente + una escena
│   └── experienceMachine.ts    Máquina de estados y ambiente por escena
├── scenes/                     Una por escena de la historia
├── components/
│   ├── AmbientBackground.tsx   El "mundo" compartido entre todas las escenas
│   ├── JuliaSignature.tsx      El nombre escrito a mano
│   ├── ConstellationNode.tsx   Cada estrella (núcleo, destellos, halo)
│   ├── StarDust.tsx            El cielo de fondo de la constelación
│   ├── Cake3D/                 El único contexto WebGL del proyecto
│   ├── Gift3D.tsx              Regalo en CSS 3D
│   └── Envelope3D.tsx          Sobre en CSS 3D
├── effects/
│   ├── WindGust.tsx            La ráfaga que apaga las velas
│   ├── Fireworks.tsx           Fuegos (modo "deseo" y modo "celebración")
│   ├── useConfetti.ts
│   ├── Balloons.tsx
│   └── AmbientParticles.tsx
├── hooks/
│   ├── useExperienceAudio.ts   Mezcla de música por escena
│   └── useQuality.ts           Presupuesto visual según el dispositivo
├── config/experience.ts        ⭐ Todo lo personalizable
└── styles/tokens.css           Paleta, tipografía, ritmo, motion
```

## Decisiones que vale la pena conocer

**Un solo mundo.** El fondo no cambia entre escenas: una única capa persistente
interpola su luz, su densidad de partículas y su viñeta hacia lo que cada escena
pide. Por eso la secuencia se siente como un plano continuo y no como nueve
páginas.

**Una sola luz para todas las velas.** Ocho velas serían ocho `pointLight` y una
caída brutal de rendimiento en un móvil normal. Hay una sola luz cálida en el
centro del anillo cuya intensidad depende de cuántas llamas siguen vivas.
Visualmente es indistinguible.

**El viento y las velas están sincronizados.** La ráfaga barre de izquierda a
derecha, y las velas se ordenan por su posición X real en 3D para apagarse en
ese mismo orden. Sin eso, la vela del fondo se apagaría antes de que el viento
llegara.

**Nada de audio en el repositorio.** Los efectos de sonido se sintetizan en el
navegador con la Web Audio API. La música es opcional y está desactivada hasta
que exista un archivo.

**GSAP y Framer Motion no se pisan.** GSAP lleva las secuencias coreografiadas
(abrir el regalo, abrir el sobre); Framer Motion lleva entradas, salidas,
gestos y springs. Nunca tocan la misma propiedad del mismo elemento.

**Se degrada, no se rompe.** `useQuality` mide el dispositivo y ajusta
partículas, DPR, sombras y geometría. `prefers-reduced-motion` calma el
movimiento sin quitar contenido.

**Un toque no puede saltarse una escena.** La escena que sale queda inerte
durante su animación de salida, y el store ignora un segundo avance dentro de
esa ventana.

## Accesibilidad

- Todo lo interactivo es un `<button>` real, alcanzable por teclado
- Foco visible en toda la experiencia
- `aria-label` en los controles y `aria-pressed` en el de sonido
- Objetivos táctiles ≥ 44 px en todos los breakpoints
- Los botones ocultos están además `disabled` (fuera del orden de tabulación)
- Sin destellos repetitivos: el único flash de la celebración dura ~80 ms

## Referencias

Construido estudiando dos proyectos open source de cumpleaños, ambos MIT. Qué se
adaptó de cada uno y sus licencias completas están en
**[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)**. No se reutilizó ningún
contenido de sus demos: ni nombres, ni fotos, ni textos.

## Deploy

Conectado a Vercel desde este repositorio. Cada `commit` a `main` se publica
solo. `vercel.json` define el build de Vite, cabeceras de seguridad y una CSP
estricta.
