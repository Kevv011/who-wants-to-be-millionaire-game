# ¿Quién quiere ser experto en inversiones?

Juego de preguntas para el evento de la Dirección de Inversiones | MINEC. Hecho con Vue 3, TypeScript y Vite.

## Uso

```bash
npm install
npm run dev      # desarrollo en http://localhost:5173
npm run build    # genera dist/ para el evento
npm run preview  # sirve dist/ localmente
```

Para el evento, abrir en pantalla completa (F11).

## Documentación

- [Reglas del juego](docs/reglas-del-juego.md)
- [Pantallas, sonidos y flujo](docs/especificacion-pantallas.md)
- [Preguntas y respuestas](docs/preguntas.json): fuente única; el juego las valida al iniciar.

## Estructura

| Ruta | Contenido |
|---|---|
| `src/App.vue` | Cambio entre pantallas y participantes ya jugados |
| `src/components/` | Pantallas de introducción, inicio, cuenta regresiva, sesión de preguntas y cierre |
| `src/game/preguntas.ts` | Carga y validación de `docs/preguntas.json` |
| `src/game/frases.ts` | Frases de la introducción, desde `docs/frases-sumamos-todos.json` |
| `src/game/audio.ts` | Reproducción y corte de sonidos |
| `public/resources/` | Imágenes, sonidos y video |
