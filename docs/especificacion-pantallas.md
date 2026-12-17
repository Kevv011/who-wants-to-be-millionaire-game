# Especificación de pantallas y flujo

Complementa a [`reglas-del-juego.md`](reglas-del-juego.md) (las reglas de negocio). Este documento describe **cómo se ve y cómo suena** el juego.

Referencia visual de la sesión de preguntas: [`referencias/sesion-preguntas.png`](referencias/sesion-preguntas.png).

---

## 1. Alcance

- Juego sencillo, de **una sola vista**, controlado con clics.
- Flujo: **Inicio → Inicio en progreso → Sesión de preguntas → Cierre → (volver a) Inicio**.

```mermaid
stateDiagram-v2
    [*] --> Inicio
    Inicio --> Cuenta: clic en "Participante n" (habilitado)
    Cuenta --> Sesion: contador llega a 0
    Sesion --> Sesion: respuesta correcta (preguntas 1–9)
    Sesion --> CierrePerdio: respuesta incorrecta
    Sesion --> CierreGano: pregunta 10 correcta
    CierrePerdio --> Inicio: "Volver al inicio"
    CierreGano --> Inicio: "Volver al inicio"
```

## 2. Recursos

**Imágenes** (`public/resources/images/`)

| Archivo | Uso |
|---|---|
| `background.webp` | Fondo de todas las pantallas |
| `millonaire-logo.webp` | Logo central (opaco en Inicio y Cierre, con opacidad reducida en Cuenta y Sesión) |
| `minec-logo.png` | Esquina superior derecha de Inicio, sobre fondo blanco difuminado |

**Sonidos** (`public/resources/sounds/`)

| Archivo | Cuándo | Duración |
|---|---|---|
| `beep-for-comodin.mp3` | Clic en "Participante n" | 1.2 s |
| `beep-for-comodin.mp3` | Clic en cualquier comodín | 1.5 s |
| `question-start.mp3` | Al mostrar cada pregunta | 3 s |
| `question-progress.mp3` | Tras `question-start`, en bucle hasta elegir respuesta | Hasta elegir |
| `respuesta-definitiva-sound.mp3` | Al elegir una respuesta | 4 s |
| `correct-answer.mp3` | Tras la respuesta definitiva, si es correcta | 4 s |
| `wrong-answer.mp3` | Tras la respuesta definitiva, si es incorrecta | Completo |
| `ask-public-comodin.mp3` | Comodín del público, 2 s después del beep | Completo |
| `phone-advantage.mp3` | Comodín del experto, 2 s después del beep | Completo |
| `goodbye.mp3` | Cierre cuando el participante **perdió** | Completo |
| `win-sound.mp3` | Cierre cuando el participante **ganó** (10 de 10) | Completo |

> Los navegadores bloquean el audio hasta la primera interacción del usuario. El clic en "Participante n" cumple esa función, así que la pantalla de Inicio no reproduce sonido al cargar.

## 3. Pantalla de Inicio

- Fondo `background.webp`; `millonaire-logo.webp` al centro.
- `minec-logo.png` en la esquina superior derecha, sobre un fondo blanco difuminado (el PNG tiene transparencia).
- 3 botones: **Participante 1**, **Participante 2**, **Participante 3**.
- Un participante que ya jugó aparece **deshabilitado** mientras no se recargue la página.
- Al hacer clic en un participante habilitado: suena `beep-for-comodin.mp3` (1.2 s) y se pasa a **Inicio en progreso** con la ronda de ese participante.
- Si `preguntas.json` no pasa la validación (RN-25), se muestra el error en lugar de los botones.

## 4. Pantalla de Inicio en progreso

- Solo fondo y `millonaire-logo.webp` con opacidad reducida.
- Texto **"Iniciando en n"**, con n bajando de 5 a 1, un número por segundo.
- Al terminar el conteo se pasa a la **Sesión de preguntas**.

## 5. Sesión de preguntas

### 5.1 Distribución (según la imagen de referencia)

| Zona | Contenido |
|---|---|
| Fondo | `background.webp` + `millonaire-logo.webp` grande, centrado y con opacidad reducida |
| Superior izquierda | 3 comodines circulares: **50:50**, **Público** (icono de personas), **Experto** (icono de teléfono fijo de oficina con cable en espiral) |
| Superior centro | Respuestas correctas acumuladas |
| Superior derecha | Escalera de progreso 1–10: la pregunta actual resaltada y las ya respondidas marcadas |
| Centro | Recuadro alargado (forma hexagonal) con el enunciado |
| Inferior | 4 recuadros de respuesta en 2×2: **A B / C D** |

Elementos de la imagen de referencia que **no** se incluyen: el botón de retirarse, las etiquetas "Seguro 1 / Seguro 2 / Premio" y los controles "Suspe>>", "Sig>>" y "Ver>>".

### 5.2 Ciclo de una pregunta

| Paso | Qué pasa en pantalla | Sonido |
|---|---|---|
| 1. Mostrar | Enunciado y 4 opciones; la escalera resalta la pregunta actual | `question-start` (3 s) |
| 2. Esperando | Opciones y comodín (si no se ha usado) habilitados | `question-progress` en bucle |
| 3. Elegir | Clic en una opción: se marca como elegida y se bloquean opciones y comodines | Se detiene `question-progress`; suena `respuesta-definitiva` (4 s) |
| 4a. Correcta | La opción en verde; el contador de correctas sube | `correct-answer` (4 s) → siguiente pregunta, o Cierre (ganó) si era la 10 |
| 4b. Incorrecta | La elegida en rojo y la correcta en verde | `wrong-answer` → Cierre (perdió) |

- El clic en una opción es la respuesta definitiva. No se puede cambiar.
- El avance a la siguiente pregunta y a Cierre es automático cuando termina el sonido.

### 5.3 Comodines

- Un solo comodín por participante (RN-13). Al usar uno, **los tres** quedan deshabilitados para el resto de la ronda.
- Solo se pueden usar en el paso 2, antes de elegir respuesta.
- Al hacer clic: suena `beep-for-comodin.mp3` (1.5 s) y el comodín usado se marca (tachado o atenuado).

| Comodín | Comportamiento |
|---|---|
| **50:50** | Oculta 2 opciones incorrectas. Quedan la correcta y una incorrecta elegida al azar. |
| **Público** | 2 s después del beep suena `ask-public-comodin.mp3`. La votación es en vivo; la app no muestra resultados. |
| **Experto** | 2 s después del beep suena `phone-advantage.mp3`. La consulta es en vivo. |

## 6. Pantalla de Cierre

- Fondo y logo igual que en Inicio.
- Muestra **cuántas preguntas respondió bien** el participante (por ejemplo, "Respondiste 6 de 10").
- Varía según el resultado:

| Resultado | Mensaje | Sonido |
|---|---|---|
| Ganó (10 de 10) | **"Felicitaciones"** | `win-sound.mp3` |
| Perdió | **"Gracias por participar"** | `goodbye.mp3` |

- Botón **"Volver al inicio"**, que regresa a Inicio con ese participante ya deshabilitado.

## 7. Contenido de las preguntas

El texto de `preguntas.json` se usa tal como viene: la aplicación no corrige ni reformula preguntas ni opciones.

## 8. Pendientes

- **P-01.** Revisar las cifras "a la fecha" antes del evento.
