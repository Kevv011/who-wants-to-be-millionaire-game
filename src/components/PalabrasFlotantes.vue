<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { secuenciaFrases, type Frase } from '../game/frases'

/** Espacio libre arriba (px) para no aparecer debajo del navbar. */
const props = withDefaults(defineProps<{ margenSuperior?: number }>(), { margenSuperior: 0 })

interface Item extends Frase {
  id: number
  x: number
  y: number
  ubicado: boolean
}

const INTERVALO_MS = 1300 // cada cuánto entra una frase nueva
const MAX_VISIBLES = 5
const SEPARACION = 28 // px mínimos entre frases
const MARGEN = 16

const contenedor = ref<HTMLElement | null>(null)
const items = ref<Item[]>([])
const elementos = new Map<number, HTMLElement>()
let siguiente = 0
let contadorId = 0
let intervalo: number | undefined

function registrar(id: number, el: unknown) {
  if (el instanceof HTMLElement) elementos.set(id, el)
  else elementos.delete(id)
}

function quitar(id: number) {
  items.value = items.value.filter((i) => i.id !== id)
}

const azar = (min: number, max: number) => min + Math.random() * Math.max(0, max - min)

/** Busca una posición al azar que no se encime con las frases visibles. */
async function lanzar() {
  const caja = contenedor.value
  if (!caja || items.value.length >= MAX_VISIBLES) return

  const frase = secuenciaFrases[siguiente]
  siguiente = (siguiente + 1) % secuenciaFrases.length
  const id = ++contadorId
  items.value.push({ ...frase, id, x: 0, y: 0, ubicado: false })

  await nextTick()
  const el = elementos.get(id)
  if (!el) return
  const ancho = el.offsetWidth
  const alto = el.offsetHeight
  const W = caja.clientWidth
  const H = caja.clientHeight
  const ocupados = items.value
    .filter((i) => i.ubicado)
    .map((i) => {
      const e = elementos.get(i.id)
      return { x: i.x, y: i.y, w: e?.offsetWidth ?? 0, h: e?.offsetHeight ?? 0 }
    })

  for (let intento = 0; intento < 30; intento++) {
    const x = azar(MARGEN, W - ancho - MARGEN)
    const y = azar(props.margenSuperior + MARGEN, H - alto - MARGEN)
    const choca = ocupados.some(
      (o) =>
        x < o.x + o.w + SEPARACION &&
        x + ancho + SEPARACION > o.x &&
        y < o.y + o.h + SEPARACION &&
        y + alto + SEPARACION > o.y,
    )
    if (!choca) {
      const item = items.value.find((i) => i.id === id)
      if (item) Object.assign(item, { x, y, ubicado: true })
      return
    }
  }
  quitar(id) // no hubo lugar libre: se intenta con la siguiente en el próximo turno
}

onMounted(() => {
  lanzar()
  intervalo = window.setInterval(lanzar, INTERVALO_MS)
})

onBeforeUnmount(() => clearInterval(intervalo))
</script>

<template>
  <div ref="contenedor" class="palabras" aria-hidden="true">
    <span
      v-for="item in items"
      :key="item.id"
      :ref="(el) => registrar(item.id, el)"
      class="palabra"
      :class="{
        'palabra--ubicada': item.ubicado,
        'palabra--destacada': item.destacada,
        'palabra--suelta': item.tipo === 'palabra',
      }"
      :style="{ transform: `translate(${item.x}px, ${item.y}px)` }"
      @animationend="quitar(item.id)"
    >
      {{ item.texto }}
    </span>
  </div>
</template>

<style scoped>
.palabras {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.palabra {
  position: absolute;
  top: 0;
  left: 0;
  max-width: min(46vw, 560px);
  text-align: center;
  font-size: clamp(1.1rem, 2.2vw, 2.4rem);
  font-weight: 600;
  line-height: 1.2;
  color: #fff;
  text-shadow: 0 0 18px rgba(79, 195, 255, 0.75), 0 2px 6px rgba(0, 0, 0, 0.8);
  opacity: 0;
  visibility: hidden;
}

.palabra--suelta {
  font-size: clamp(1rem, 1.8vw, 2rem);
  color: #b9e6ff;
  letter-spacing: 0.04em;
}

.palabra--destacada {
  font-size: clamp(1.4rem, 3vw, 3.3rem);
  font-weight: 700;
  color: var(--dorado);
  text-shadow: 0 0 22px rgba(255, 211, 77, 0.6), 0 2px 6px rgba(0, 0, 0, 0.8);
}

/* 1.5 s aparecer + 3 s visible + 1.5 s desvanecer */
.palabra--ubicada {
  visibility: visible;
  animation: aparecer-desvanecer 6s ease-in-out forwards;
}

@keyframes aparecer-desvanecer {
  0% {
    opacity: 0;
    filter: blur(6px);
  }
  25% {
    opacity: 1;
    filter: blur(0);
  }
  75% {
    opacity: 1;
    filter: blur(0);
  }
  100% {
    opacity: 0;
    filter: blur(6px);
  }
}

@media (max-width: 760px) {
  .palabra {
    max-width: 80vw;
  }
}
</style>
