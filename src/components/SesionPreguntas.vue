<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import LogoJuego from './LogoJuego.vue'
import IconoComodin, { type TipoComodin } from './IconoComodin.vue'
import { detener, detenerTodo, esperar, reproducir } from '../game/audio'
import { PREGUNTAS_POR_RONDA, type OpcionId, type Ronda } from '../game/preguntas'

const props = defineProps<{ ronda: Ronda }>()
const emit = defineEmits<{ fin: [resultado: { correctas: number; gano: boolean }] }>()

/**
 * presentando: suena question-start, opciones bloqueadas
 * esperando:   opciones y comodín habilitados, suena question-progress
 * definitiva:  opción elegida, suena respuesta-definitiva
 * correcta / incorrecta: se revela el resultado
 */
type Fase = 'presentando' | 'esperando' | 'definitiva' | 'correcta' | 'incorrecta'

const COMODINES: { tipo: TipoComodin; nombre: string }[] = [
  { tipo: 'cincuenta', nombre: 'Comodín 50:50' },
  { tipo: 'publico', nombre: 'Consulta al público' },
  { tipo: 'experto', nombre: 'Consulta a un experto' },
]

const indice = ref(0)
const correctas = ref(0)
const fase = ref<Fase>('presentando')
const seleccion = ref<OpcionId | null>(null)
const ocultas = ref<OpcionId[]>([])
const comodinUsado = ref<TipoComodin | null>(null)
const comodinSonando = ref<TipoComodin | null>(null)

// Cada flujo asíncrono guarda su número; si cambió, otro flujo tomó el control y este se abandona.
let flujo = 0

const pregunta = computed(() => props.ronda.preguntas[indice.value])
const escalones = Array.from({ length: PREGUNTAS_POR_RONDA }, (_, i) => PREGUNTAS_POR_RONDA - i)

function estadoEscalon(n: number) {
  const actual = indice.value + 1
  if (n < actual) return 'superado'
  if (n > actual) return ''
  if (fase.value === 'correcta') return 'superado actual'
  if (fase.value === 'incorrecta') return 'fallido'
  return 'actual'
}

function claseOpcion(id: OpcionId) {
  const revelada = fase.value === 'correcta' || fase.value === 'incorrecta'
  return {
    'opcion--oculta': ocultas.value.includes(id),
    'opcion--elegida': fase.value === 'definitiva' && seleccion.value === id,
    'opcion--correcta': revelada && id === pregunta.value.respuestaCorrecta,
    'opcion--incorrecta': fase.value === 'incorrecta' && id === seleccion.value,
  }
}

async function iniciarPregunta() {
  const f = ++flujo
  fase.value = 'presentando'
  seleccion.value = null
  ocultas.value = []
  await reproducir('inicioPregunta', { maxMs: 3000 })
  if (f !== flujo) return
  fase.value = 'esperando'
  reproducir('progresoPregunta', { bucle: true })
}

async function elegir(id: OpcionId) {
  if (fase.value !== 'esperando' || ocultas.value.includes(id)) return
  const f = ++flujo
  detenerTodo()
  comodinSonando.value = null
  seleccion.value = id
  fase.value = 'definitiva'

  await reproducir('respuestaDefinitiva', { maxMs: 4000 })
  if (f !== flujo) return

  if (id === pregunta.value.respuestaCorrecta) {
    fase.value = 'correcta'
    correctas.value++
    await reproducir('correcta', { maxMs: 4000 })
    if (f !== flujo) return
    if (indice.value === props.ronda.preguntas.length - 1) {
      emit('fin', { correctas: correctas.value, gano: true })
    } else {
      indice.value++
      iniciarPregunta()
    }
  } else {
    fase.value = 'incorrecta'
    await reproducir('incorrecta')
    if (f !== flujo) return
    emit('fin', { correctas: correctas.value, gano: false })
  }
}

async function usarComodin(tipo: TipoComodin) {
  if (fase.value !== 'esperando' || comodinUsado.value) return
  const f = flujo
  comodinUsado.value = tipo
  comodinSonando.value = tipo
  detener('progresoPregunta')

  await reproducir('beep', { maxMs: 1500 })
  if (f !== flujo) return

  if (tipo === 'cincuenta') {
    const p = pregunta.value
    const incorrectas = p.opciones.map((o) => o.id).filter((id) => id !== p.respuestaCorrecta)
    const queda = incorrectas[Math.floor(Math.random() * incorrectas.length)]
    ocultas.value = incorrectas.filter((id) => id !== queda)
  } else {
    await esperar(2000)
    if (f !== flujo) return
    await reproducir(tipo === 'publico' ? 'publico' : 'experto')
    if (f !== flujo) return
  }

  comodinSonando.value = null
  reproducir('progresoPregunta', { bucle: true })
}

onMounted(iniciarPregunta)
onBeforeUnmount(() => {
  flujo++
  detenerTodo()
})
</script>

<template>
  <section class="sesion">
    <LogoJuego tenue class="sesion__logo" />

    <header class="sesion__cabecera">
      <div class="comodines">
        <button
          v-for="c in COMODINES"
          :key="c.tipo"
          class="comodin"
          :class="{
            'comodin--usado': comodinUsado === c.tipo,
            'comodin--sonando': comodinSonando === c.tipo,
          }"
          :disabled="comodinUsado !== null || fase !== 'esperando'"
          :aria-label="c.nombre"
          :title="c.nombre"
          @click="usarComodin(c.tipo)"
        >
          <IconoComodin :tipo="c.tipo" />
        </button>
      </div>

      <div class="contador" aria-live="polite">
        <span class="contador__numero">{{ correctas }}</span>
        <span class="contador__etiqueta">correctas</span>
      </div>

      <ol class="escalera" aria-label="Progreso">
        <li v-for="n in escalones" :key="n" class="escalon" :class="estadoEscalon(n)">
          <span class="escalon__numero">{{ n }}</span>
          <span class="escalon__marca">◆</span>
        </li>
      </ol>
    </header>

    <div class="sesion__juego">
      <Transition name="pregunta" mode="out-in">
        <div :key="pregunta.id" class="tablero">
          <div class="linea fila">
            <div class="hexa enunciado">
              <p class="hexa__in">{{ pregunta.pregunta }}</p>
            </div>
          </div>

          <div v-for="fila in [0, 2]" :key="fila" class="linea fila fila--respuestas">
            <button
              v-for="op in pregunta.opciones.slice(fila, fila + 2)"
              :key="op.id"
              class="hexa opcion"
              :class="claseOpcion(op.id)"
              :disabled="fase !== 'esperando' || ocultas.includes(op.id)"
              @click="elegir(op.id)"
            >
              <span class="hexa__in">
                <span class="opcion__letra">◆ {{ op.id }}:</span>
                <span class="opcion__texto">{{ op.texto }}</span>
              </span>
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.sesion {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  display: grid;
  grid-template-rows: auto 1fr;
  padding: 2.5vh 0 3vh;
}

.sesion__logo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(80vh, 80vw);
  transform: translate(-50%, -55%);
  pointer-events: none;
}

/* ---------- Cabecera: comodines, contador, escalera ---------- */
.sesion__cabecera {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  grid-template-areas: 'comodines contador escalera';
  align-items: start;
  gap: 1vw;
  padding: 0 2.5vw;
}

.comodines {
  grid-area: comodines;
  display: flex;
  gap: 1vw;
}

.contador {
  grid-area: contador;
}

.escalera {
  grid-area: escalera;
}

.comodin {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(84px, 8.5vw, 160px);
  aspect-ratio: 1.6;
  border-radius: 50%;
  font-size: clamp(1.2rem, 2vw, 2.4rem);
  background: radial-gradient(ellipse at 50% 35%, var(--azul-medio), var(--azul-noche) 75%);
  border: 3px solid #c8d1e6;
  box-shadow: 0 0 12px rgba(79, 195, 255, 0.5);
  transition: transform 0.15s ease, filter 0.2s ease, opacity 0.2s ease;
}

@media (hover: hover) {
  .comodin:not(:disabled):hover {
    transform: scale(1.07);
    filter: brightness(1.25);
  }

  .opcion:not(:disabled):hover {
    filter: brightness(1.3);
  }
}

.comodin:disabled:not(.comodin--usado) {
  opacity: 0.45;
}

.comodin--sonando {
  border-color: var(--naranja);
  animation: pulso 0.9s ease-in-out infinite alternate;
}

/* Comodín ya usado: tachado con una X roja */
.comodin--usado::before,
.comodin--usado::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 12%;
  width: 76%;
  height: 0.16em;
  background: var(--rojo);
  border-radius: 4px;
  box-shadow: 0 0 6px rgba(0, 0, 0, 0.6);
}

.comodin--usado::before {
  transform: rotate(28deg);
}

.comodin--usado::after {
  transform: rotate(-28deg);
}

@keyframes pulso {
  to {
    box-shadow: 0 0 26px var(--naranja);
  }
}

.contador {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
}

.contador__numero {
  font-size: clamp(2rem, 4vw, 4.5rem);
  font-weight: 700;
  color: var(--dorado);
  text-shadow: 0 0 16px rgba(255, 211, 77, 0.6);
}

.contador__etiqueta {
  margin-top: 0.3em;
  font-size: clamp(0.8rem, 1vw, 1.1rem);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.85;
}

.escalera {
  justify-self: end;
  list-style: none;
  margin: 0;
  padding: 0.6vh 0.5vw;
  width: clamp(150px, 13vw, 240px);
  background: rgba(4, 10, 44, 0.78);
  border: 2px solid #c8d1e6;
  border-radius: 6px;
  font-size: clamp(0.85rem, 2.4vh, 1.6rem);
}

.escalon {
  display: flex;
  align-items: center;
  gap: 0.6em;
  padding: 0.05em 0.7em;
  border-radius: 999px;
}

.escalon__numero {
  min-width: 1.6em;
  text-align: right;
  font-weight: 700;
  color: var(--naranja);
}

.escalon__marca {
  font-size: 0.6em;
  opacity: 0.35;
}

.escalon.superado .escalon__marca {
  opacity: 1;
  color: var(--dorado);
}

.escalon.actual {
  background: linear-gradient(90deg, #a0560a, var(--naranja), #a0560a);
}

.escalon.actual .escalon__numero,
.escalon.fallido .escalon__numero {
  color: #fff;
}

.escalon.fallido {
  background: var(--rojo);
}

/* ---------- Pregunta y respuestas ---------- */
.sesion__juego {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.tablero {
  display: flex;
  flex-direction: column;
  gap: 2.2vh;
}

.fila {
  display: flex;
  padding: 0 1.5vw;
}

.enunciado {
  flex: 1;
  margin: 0 3vw;
  font-size: clamp(1.2rem, 2.1vw, 2.5rem);
  font-weight: 600;
}

.enunciado .hexa__in {
  justify-content: center;
  margin: 0;
  min-height: 3.4em;
  padding-block: 0.7em;
  text-align: center;
  line-height: 1.25;
}

.fila--respuestas {
  gap: 2vw;
}

.opcion {
  flex: 1 1 0;
  min-width: 0;
  font-size: clamp(1rem, 1.55vw, 1.9rem);
  text-align: left;
  transition: filter 0.15s ease;
}

.opcion .hexa__in {
  gap: 0.5em;
  min-height: 3.2em;
  line-height: 1.2;
}

.opcion__letra {
  flex: none;
  color: var(--naranja);
  font-weight: 700;
}

.opcion--oculta .hexa__in > * {
  visibility: hidden;
}

.opcion--elegida {
  color: #000;
}

.opcion--elegida .opcion__letra,
.opcion--correcta .opcion__letra,
.opcion--incorrecta .opcion__letra {
  color: #fff;
}

.opcion--elegida {
  --relleno: linear-gradient(180deg, #b86a0c 0%, var(--naranja) 50%, #b86a0c 100%);
}

.opcion--correcta {
  --relleno: linear-gradient(180deg, #0d6b2c 0%, var(--verde) 50%, #0d6b2c 100%);
  animation: parpadeo 0.45s ease-in-out 4 alternate;
}

.opcion--incorrecta {
  --relleno: linear-gradient(180deg, #7a1414 0%, var(--rojo) 50%, #7a1414 100%);
}

.opcion--correcta,
.opcion--incorrecta {
  color: #fff;
}

@keyframes parpadeo {
  from {
    filter: brightness(1);
  }
  to {
    filter: brightness(1.6);
  }
}

.pregunta-enter-active,
.pregunta-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.pregunta-enter-from {
  opacity: 0;
  transform: translateY(2vh);
}

.pregunta-leave-to {
  opacity: 0;
}

/* ---------- Pantallas angostas o bajas: escalera horizontal debajo de los comodines ---------- */
@media (max-width: 760px), (max-height: 560px) {
  .sesion {
    padding-block: 12px 16px;
    row-gap: 12px;
  }

  .sesion__cabecera {
    grid-template-columns: 1fr auto;
    grid-template-areas:
      'comodines contador'
      'escalera escalera';
    align-items: center;
    row-gap: 10px;
    padding: 0 16px;
  }

  .escalera {
    justify-self: stretch;
    width: auto;
    display: flex;
    flex-direction: row-reverse;
    gap: 2px;
    padding: 4px;
    font-size: clamp(0.8rem, 3.4vw, 1.1rem);
  }

  .escalon {
    flex: 1;
    justify-content: center;
    padding: 0.2em 0;
  }

  .escalon__numero {
    min-width: 0;
    text-align: center;
  }

  .escalon__marca {
    display: none;
  }

  .escalon.superado:not(.actual) {
    background: rgba(245, 166, 35, 0.38);
  }

  .escalon.superado .escalon__numero {
    color: var(--dorado);
  }

  .escalon.superado.actual .escalon__numero {
    color: #fff;
  }

  .tablero {
    gap: 12px;
  }

  .enunciado {
    margin: 0;
  }

  .enunciado .hexa__in {
    min-height: 0;
    padding-block: 0.6em;
  }

  .opcion .hexa__in {
    min-height: 0;
    padding-block: 0.5em;
  }
}

/* Pantallas bajas (móvil horizontal): textos más chicos para que quepa sin desplazar */
@media (max-height: 560px) and (min-width: 761px) {
  .comodin {
    width: clamp(64px, 7vw, 110px);
    font-size: clamp(1rem, 1.6vw, 1.6rem);
  }

  .contador__numero {
    font-size: clamp(1.6rem, 3vw, 2.4rem);
  }

  .enunciado {
    font-size: clamp(1rem, 1.9vw, 1.5rem);
  }

  .opcion {
    font-size: clamp(0.85rem, 1.45vw, 1.2rem);
  }

  .tablero {
    gap: 8px;
  }
}

/* Móvil vertical: respuestas en una sola columna */
@media (max-width: 760px) {
  .comodines {
    gap: 8px;
  }

  .comodin {
    width: clamp(62px, 19vw, 110px);
    font-size: clamp(1rem, 4.6vw, 1.6rem);
    border-width: 2px;
  }

  .contador__numero {
    font-size: clamp(1.8rem, 9vw, 2.8rem);
  }

  .contador__etiqueta {
    font-size: 0.7rem;
  }

  .sesion__juego {
    justify-content: center;
  }

  .fila {
    padding: 0 16px;
  }

  .enunciado {
    font-size: clamp(1.05rem, 4.6vw, 1.4rem);
  }

  .fila--respuestas {
    flex-direction: column;
    gap: 10px;
    background: none;
  }

  .opcion {
    flex: none;
    font-size: clamp(0.95rem, 4vw, 1.15rem);
  }
}
</style>
