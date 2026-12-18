<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import LogoJuego from './LogoJuego.vue'
import { IMAGENES } from '../game/recursos'
import { detenerTodo, reproducir } from '../game/audio'
import { TOTAL_RONDAS } from '../game/preguntas'

/**
 * conIntro: se llega desde la Introducción. Suena introduction.mp3 con el logo completo
 * y a los 15 s aparecen los participantes mientras el logo se atenúa.
 * Sin intro (al volver del Cierre) la pantalla ya está en su estado final.
 */
const props = defineProps<{ jugados: number[]; errores: string[]; conIntro: boolean }>()
const emit = defineEmits<{ elegir: [participante: number] }>()

const INICIO_APARICION_MS = 15000
const RETRASO_ENTRE_PARTICIPANTES_S = 1.5 // 3 participantes de 2 s cada uno: 5 s en total

type Etapa = 'intro' | 'apareciendo' | 'lista'

const participantes = Array.from({ length: TOTAL_RONDAS }, (_, i) => i + 1)
const etapa = ref<Etapa>(props.conIntro ? 'intro' : 'lista')
// Un participante se puede elegir cuando terminó su animación de entrada.
const visibles = ref<number[]>(props.conIntro ? [] : [...participantes])
const eligiendo = ref<number | null>(null)
let temporizador: number | undefined

function aparecio(n: number) {
  if (etapa.value !== 'apareciendo' || visibles.value.includes(n)) return
  visibles.value.push(n)
  if (visibles.value.length === participantes.length) etapa.value = 'lista'
}

async function elegir(n: number) {
  if (eligiendo.value !== null || props.jugados.includes(n) || !visibles.value.includes(n)) return
  eligiendo.value = n
  detenerTodo() // corta la música de introducción si aún sonaba
  await reproducir('beep', { maxMs: 1200 })
  emit('elegir', n)
}

onMounted(() => {
  if (props.conIntro) {
    temporizador = window.setTimeout(() => (etapa.value = 'apareciendo'), INICIO_APARICION_MS)
  }
})

onBeforeUnmount(() => clearTimeout(temporizador))
</script>

<template>
  <section class="inicio">
    <div class="minec">
      <img :src="IMAGENES.logoMinec" alt="Ministerio de Economía" />
    </div>

    <LogoJuego class="inicio__logo" :tenue="etapa !== 'intro'" />

    <div v-if="errores.length" class="errores" role="alert">
      <strong>No se puede iniciar el juego: hay errores en preguntas.json</strong>
      <ul>
        <li v-for="e in errores" :key="e">{{ e }}</li>
      </ul>
    </div>

    <div v-else class="participantes linea" :class="{ 'participantes--intro': etapa === 'intro' }">
      <button
        v-for="(n, i) in participantes"
        :key="n"
        class="hexa participante"
        :class="{
          'participante--activo': eligiendo === n,
          'participante--oculto': etapa === 'intro',
          'participante--entrando': etapa === 'apareciendo',
        }"
        :style="{ animationDelay: `${i * RETRASO_ENTRE_PARTICIPANTES_S}s` }"
        :disabled="jugados.includes(n) || eligiendo !== null || !visibles.includes(n)"
        @animationend="aparecio(n)"
        @click="elegir(n)"
      >
        <span class="hexa__in">Participante {{ n }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.inicio {
  position: relative;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5vh;
  padding: 4vh 2rem;
}

.minec {
  position: absolute;
  top: 3vh;
  right: 2.5vw;
  width: clamp(150px, 17vw, 320px);
  padding: 0.6vw 1vw;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 0 22px 14px rgba(255, 255, 255, 0.85);
}

.minec img {
  display: block;
  width: 100%;
}

.inicio__logo {
  width: min(58vh, 70vw);
}

.participantes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2vw;
  width: 100%;
  padding: 0 2vw;
  /* La línea crece desde el centro junto con la aparición de los participantes */
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  transition: background-size 4.5s ease-out;
}

.participantes--intro {
  background-size: 0% 100%;
}

.participante--oculto {
  opacity: 0;
}

.participante--entrando {
  animation: entrar 2s ease-out both;
}

@keyframes entrar {
  from {
    opacity: 0;
    transform: translateY(3vh) scale(0.92);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* Mientras entra, no se distingue como deshabilitado */
.participantes .participante--entrando:disabled:not(.participante--activo) {
  filter: none;
}

.participante {
  min-width: clamp(200px, 20vw, 360px);
  font-size: clamp(1.1rem, 1.7vw, 2rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.participante .hexa__in {
  justify-content: center;
  padding-block: 0.7em;
}

@media (hover: hover) {
  .participante:not(:disabled):hover {
    transform: scale(1.04);
    filter: brightness(1.2);
  }
}

.participante--activo {
  --relleno: linear-gradient(180deg, #a0560a 0%, var(--naranja) 50%, #a0560a 100%);
}

.participante:disabled:not(.participante--activo) {
  filter: grayscale(1) brightness(0.55);
}

.errores {
  max-width: 900px;
  padding: 1.2rem 1.6rem;
  background: rgba(120, 10, 10, 0.85);
  border: 2px solid #ff8a80;
  border-radius: 12px;
  font-size: 1.1rem;
}

.errores ul {
  margin: 0.6rem 0 0;
  padding-left: 1.2rem;
}

/* Pantallas bajas (móvil horizontal): todo más compacto */
@media (max-height: 560px) {
  .inicio {
    gap: 3vh;
    padding-block: 2vh;
  }

  .inicio__logo {
    width: min(52vh, 60vw);
  }

  .participante .hexa__in {
    padding-block: 0.45em;
  }
}

/* Móvil vertical: logo MINEC arriba, botones apilados */
@media (max-width: 760px) {
  .inicio {
    gap: 3.5vh;
    padding: 20px 16px;
  }

  .minec {
    position: static;
    width: min(220px, 60vw);
    padding: 6px 10px;
    border-radius: 10px;
    box-shadow: 0 0 16px 10px rgba(255, 255, 255, 0.85);
  }

  .inicio__logo {
    width: min(42vh, 78vw);
  }

  .participantes {
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 0;
    background: none;
  }

  .participante {
    width: min(340px, 100%);
    min-width: 0;
    font-size: 1.15rem;
  }

  .errores {
    font-size: 0.95rem;
    padding: 1rem;
  }
}
</style>
