# ¿Quién quiere ser experto en inversiones? — Reglas del juego

**Organiza:** Dirección de Inversiones | MINEC
**Lema:** ¡Sumamos todos!
**Fuente de preguntas:** `preguntas.json`
**Pantallas, sonidos y flujo visual:** [`especificacion-pantallas.md`](especificacion-pantallas.md)

Este documento define las reglas de negocio que debe seguir la aplicación del juego.

---

## 1. Estructura general

| Elemento | Valor |
|---|---|
| Participantes | 3 |
| Rondas | 3 (una por participante) |
| Preguntas por ronda | 10 |
| Preguntas totales | 30 |
| Opciones por pregunta | 4 (A, B, C, D) |
| Respuestas correctas por pregunta | Exactamente 1 |

- **RN-01.** Cada participante juega solo su propia ronda: el participante n juega la ronda n de `preguntas.json`.
- **RN-02.** Las preguntas de una ronda son exclusivas de ese participante. No se reutilizan ni se pasan a otro participante.
- **RN-03.** Los participantes se eligen libremente desde la pantalla de inicio, en cualquier orden.
- **RN-04.** Un participante que ya jugó queda deshabilitado en la pantalla de inicio mientras no se recargue la página. Al recargar, los tres vuelven a estar disponibles.

## 2. Composición y orden de las preguntas

- **RN-05.** Cada ronda tiene 2 preguntas fáciles, 3 intermedias y 5 difíciles.
- **RN-06.** Las preguntas salen en orden fijo, de la 1 a la 10, y la dificultad sube: fáciles (1–2), intermedias (3–5) y difíciles (6–10).
- **RN-07.** Las preguntas y sus opciones no se reordenan al azar. Lo que se ve en pantalla coincide con el orden de `preguntas.json` (A, B, C, D).

## 3. Flujo de cada pregunta

1. **Pregunta mostrada.** Se ven el enunciado, las 4 opciones y el progreso en la escalera (1–10).
2. **Respuesta elegida.** Un clic en una opción es la **respuesta definitiva**. No hay paso de confirmación.
3. **Respuesta revelada.** Automáticamente, tras el sonido de respuesta definitiva:
   - **Correcta:** la opción se marca en verde y se pasa a la siguiente pregunta.
   - **Incorrecta:** la elegida se marca en rojo y la correcta en verde. El juego termina.

- **RN-08.** Una vez elegida la opción no se puede cambiar.
- **RN-09.** No hay temporizador por pregunta.
- **RN-10.** Una respuesta incorrecta **termina la ronda** del participante y lleva a la pantalla de cierre.
- **RN-11.** Responder bien las 10 preguntas es **ganar**, y también lleva a la pantalla de cierre.
- **RN-12.** El juego se controla con clics. No hay atajos de teclado ni controles ocultos.

## 4. Comodines

Hay tres tipos de comodín: **50:50**, **Consulta al público** y **Consulta a un experto**.

- **RN-13.** Cada participante puede usar **un solo comodín** en toda su ronda, del tipo que prefiera. Al usarlo, los tres quedan deshabilitados para el resto de su ronda.
- **RN-14.** El comodín solo se puede usar antes de elegir la respuesta de la pregunta actual.
- **RN-15.** Un comodín no usado no pasa a otro participante.
- **RN-16. 50:50:** se ocultan 2 opciones incorrectas. Quedan la correcta y una incorrecta elegida al azar.
- **RN-17. Consulta al público:** el público opina en vivo. La aplicación solo reproduce el sonido y marca el comodín como usado.
- **RN-18. Consulta a un experto:** el participante consulta a un colaborador presente. La aplicación solo reproduce el sonido y marca el comodín como usado.

## 5. Resultado

- **RN-19.** No hay puntos por dificultad. El resultado es el **número de respuestas correctas** (0 a 10).
- **RN-20.** Durante la ronda se muestra el número de respuestas correctas acumuladas.
- **RN-21.** La pantalla de cierre muestra cuántas preguntas respondió bien el participante, con un mensaje y sonido distintos si ganó (10 de 10) o perdió.
- **RN-22.** La aplicación no compara participantes ni declara un ganador entre ellos.

## 6. Datos y validación

- **RN-23.** Las preguntas y sus respuestas correctas se cargan desde `preguntas.json`. La aplicación no tiene preguntas escritas en el código.
- **RN-24.** `preguntas.json` es la fuente validada: `respuestasValidadas: true` indica que las respuestas correctas fueron revisadas por la Dirección.
- **RN-25.** Al iniciar, la aplicación verifica que haya 3 rondas, 10 preguntas por ronda, 4 opciones por pregunta y una `respuestaCorrecta` que exista entre las opciones. Si algo falla, muestra el error y no deja empezar.
- **RN-26.** La respuesta correcta nunca se distingue en pantalla antes de que el participante elija.

## 7. Pendientes antes del evento

- [x] Validar la respuesta correcta de las 30 preguntas en `preguntas.json`.
- [ ] Revisar las cifras "a la fecha" (preguntas de beneficiarios, usuarios y empleos), que deben estar al día el día del evento.
