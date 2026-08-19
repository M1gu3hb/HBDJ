# Música

Coloca aquí el archivo de la canción con el nombre `theme.mp3`:

```
public/audio/theme.mp3
```

Después abre `src/config/experience.ts` y cambia:

```ts
music: {
  enabled: true,   // <- de false a true
  src: "/audio/theme.mp3",
  volume: 0.28,
}
```

La experiencia funciona perfectamente sin este archivo. Si `enabled` es `false`,
o si el archivo no existe, no se intenta reproducir nada y no aparece ningún
error: los efectos de sonido siguen funcionando porque se generan en el
navegador.

Usa únicamente música que tengas derecho a utilizar.
