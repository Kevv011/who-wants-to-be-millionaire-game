# ¿Quién quiere ser experto en inversiones? — Reglas del juego

**Organiza:** Dirección de Inversiones | MINEC
**Lema:** ¡Sumamos todos!
**Fuente de preguntas:** `preguntas.json`

Este documento define las reglas de negocio que debe seguir la aplicación del juego. Las reglas marcadas como **[Configurable]** tienen un valor por defecto que se puede ajustar antes del evento sin cambiar la lógica.

---

## 1. Estructura general

| Elemento | Valor |
|---|---|
| Concursantes | 3 |
| Rondas | 3 (una por concursante) |
| Preguntas por ronda | 10 |
| Preguntas totales | 30 |
| Opciones por pregunta | 4 (A, B, C, D) |
| Respuestas correctas por pregunta | Exactamente 1 |

- **RN-01.** Cada concursante juega solo su propia ronda: el concursante 1 juega la ronda 1, el concursante 2 la ronda 2 y el concursante 3 la ronda 3.
- **RN-02.** Las preguntas de una ronda son exclusivas de ese concursante. No se reutilizan ni se pasan a otro concursante.
- **RN-03.** Las rondas se juegan en orden (1 → 2 → 3). No se puede empezar una ronda mientras la anterior siga abierta.

## 2. Composición y orden de las preguntas

- **RN-04.** Cada ronda tiene 2 preguntas fáciles, 3 intermedias y 5 difíciles.
- **RN-05.** Las preguntas salen en orden fijo, de la 1 a la 10, y la dificultad sube: fáciles (1–2), intermedias (3–5) y difíciles (6–10).
- **RN-06.** Las preguntas y sus opciones no se reordenan al azar. Lo que se ve en pantalla coincide con el orden de `preguntas.json` (A, B, C, D).

## 3. Flujo de cada pregunta

Cada pregunta pasa por estos estados, siempre en este orden:

1. **Pregunta mostrada.** Se ven el enunciado, las 4 opciones, el número ("Pregunta X de 10") y la dificultad.
2. **Respuesta seleccionada.** El concursante dice su opción y el presentador la marca en pantalla.
3. **Respuesta confirmada ("¿Última palabra?").** El presentador fija la selección. Desde aquí ya no se puede cambiar.
4. **Respuesta revelada.** Se marca en verde la opción correcta y, si el concursante falló, la suya en rojo.
5. **Siguiente pregunta.** El presentador avanza manualmente.

- **RN-07.** El concursante tiene que elegir antes de que se revele la respuesta. No se puede revelar una pregunta sin una opción confirmada, salvo que se acabe el tiempo (RN-10).
- **RN-08.** Mientras la respuesta no esté confirmada, el concursante puede cambiar de opción.
- **RN-09.** Solo el presentador controla la aplicación (seleccionar, confirmar, revelar, avanzar y activar el comodín). El público y los concursantes no interactúan con la pantalla.
- **RN-10. [Configurable]** Tiempo por pregunta: **60 segundos**, y **0** significa sin límite. Si el tiempo se acaba sin respuesta confirmada, la pregunta cuenta como incorrecta y se revela la respuesta correcta.

## 4. Comodines

Hay tres tipos de comodín: **50/50**, **Consulta al público** y **Consulta a un experto**.

- **RN-11.** Cada concursante puede usar **un solo comodín** en toda su ronda, del tipo que prefiera.
- **RN-12.** El comodín se activa antes de confirmar la respuesta. Después de confirmar ya no se puede usar en esa pregunta.
- **RN-13.** Una vez usado, el comodín se marca como gastado para ese concursante y no se puede volver a activar.
- **RN-14.** Un comodín que el concursante no usó **no pasa** a la ronda siguiente ni a otro concursante.
- **RN-15. 50/50:** se eliminan 2 opciones incorrectas elegidas al azar entre las tres incorrectas. Quedan la correcta y una incorrecta.
- **RN-16. Consulta al público:** el público vota a mano alzada o en voz alta y el presentador anuncia el resultado. La aplicación solo registra que se usó el comodín. **[Configurable]** Duración: 30 segundos.
- **RN-17. Consulta a un experto:** el concursante elige a un colaborador presente y le consulta. **[Configurable]** Duración: 30 segundos. El experto no puede ver la respuesta correcta.

## 5. Puntuación

- **RN-18. [Configurable]** Puntos por respuesta correcta según dificultad:

| Dificultad | Puntos | Preguntas | Máximo |
|---|---|---|---|
| Fácil | 1 | 2 | 2 |
| Intermedia | 2 | 3 | 6 |
| Difícil | 3 | 5 | 15 |
| **Total por ronda** | | **10** | **23** |

- **RN-19.** Una respuesta incorrecta o sin contestar vale 0 puntos y no resta.
- **RN-20.** Una respuesta incorrecta **no elimina** al concursante. Juega sus 10 preguntas completas.
- **RN-21.** Usar un comodín no quita puntos.
- **RN-22.** Durante la ronda se muestra el puntaje acumulado del concursante. Al terminar las 3 rondas aparece la tabla final con los tres concursantes.

## 6. Ganador y desempate

- **RN-23.** Gana el concursante con más puntos al cierre de la ronda 3.
- **RN-24.** Si hay empate, se aplican estos criterios en orden hasta romperlo:
  1. Más respuestas difíciles correctas.
  2. Más respuestas correctas en total.
  3. No haber usado comodín.
  4. Pregunta de desempate del presentador: gana quien la contesta bien primero.

## 7. Datos y validación

- **RN-25.** Las preguntas se cargan desde `preguntas.json`. La aplicación no debe tener preguntas escritas dentro del código.
- **RN-26.** Al iniciar, la aplicación verifica que haya 3 rondas, 10 preguntas por ronda, 4 opciones por pregunta, una `respuestaCorrecta` que exista entre las opciones y la distribución de dificultad de RN-04. Si algo falla, muestra el error y no deja empezar el juego.
- **RN-27.** Si `respuestasValidadas` es `false`, la aplicación muestra al presentador (no al público) un aviso de que las respuestas son provisionales.
- **RN-28.** La respuesta correcta nunca aparece en la vista del público antes de revelarla.

## 8. Controles del presentador (referencia)

| Acción | Tecla sugerida |
|---|---|
| Seleccionar opción | `A` `B` `C` `D` |
| Confirmar respuesta | `Enter` |
| Revelar respuesta | `Espacio` |
| Siguiente pregunta | `→` |
| Comodín 50/50 / Público / Experto | `1` / `2` / `3` |
| Pausar / reanudar temporizador | `P` |

## 9. Pendientes antes del evento

- [ ] Validar la respuesta correcta de las 30 preguntas en `preguntas.json` y cambiar `respuestasValidadas` a `true`.
- [ ] Confirmar los valores configurables: tiempo por pregunta, duración de los comodines y puntos por dificultad.
- [ ] Revisar las cifras "a la fecha" (preguntas de beneficiarios, usuarios y empleos), que deben estar al día el día del evento.
