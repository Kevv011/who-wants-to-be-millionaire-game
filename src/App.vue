<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PantallaIntroduccion from './components/PantallaIntroduccion.vue'
import PantallaInicio from './components/PantallaInicio.vue'
import PantallaCuenta from './components/PantallaCuenta.vue'
import SesionPreguntas from './components/SesionPreguntas.vue'
import PantallaCierre from './components/PantallaCierre.vue'
import { cargaPreguntas } from './game/preguntas'
import { desbloquearAudio, precargarSonidos, reproducir } from './game/audio'
import { IMAGENES } from './game/recursos'

type Pantalla = 'introduccion' | 'inicio' | 'cuenta' | 'sesion' | 'cierre'

const pantalla = ref<Pantalla>('introduccion')
// Inicio solo hace la secuencia de música y aparición cuando se llega desde la Introducción.
const inicioConIntro = ref(false)
const participante = ref<number | null>(null)
// Participantes que ya jugaron en esta sesión del navegador (se reinicia al recargar).
const jugados = ref<number[]>([])
const resultado = ref({ correctas: 0, gano: false })

const errores = cargaPreguntas.ok ? [] : cargaPreguntas.errores
const ronda = computed(() =>
  cargaPreguntas.ok && participante.value ? cargaPreguntas.rondas[participante.value - 1] : null,
)

// Se ejecuta dentro del clic en "Play": el audio arranca ahí mismo y queda habilitado para el resto del juego.
function comenzar() {
  reproducir('introduccion')
  desbloquearAudio(['introduccion'])
  inicioConIntro.value = true
  pantalla.value = 'inicio'
}

function elegirParticipante(n: number) {
  participante.value = n
  jugados.value.push(n)
  pantalla.value = 'cuenta'
}

function terminarSesion(r: { correctas: number; gano: boolean }) {
  resultado.value = r
  pantalla.value = 'cierre'
}

function volverAlInicio() {
  participante.value = null
  inicioConIntro.value = false
  pantalla.value = 'inicio'
}

onMounted(precargarSonidos)
</script>

<template>
  <main class="escenario" :style="{ backgroundImage: `url(${IMAGENES.fondo})` }">
    <div class="escenario__contenido">
      <Transition name="pantalla" mode="out-in">
        <PantallaIntroduccion v-if="pantalla === 'introduccion'" @continuar="comenzar" />
        <PantallaInicio
          v-else-if="pantalla === 'inicio'"
          :jugados="jugados"
          :errores="errores"
          :con-intro="inicioConIntro"
          @elegir="elegirParticipante"
        />
        <PantallaCuenta v-else-if="pantalla === 'cuenta'" @fin="pantalla = 'sesion'" />
        <SesionPreguntas v-else-if="pantalla === 'sesion' && ronda" :ronda="ronda" @fin="terminarSesion" />
        <PantallaCierre
          v-else-if="pantalla === 'cierre'"
          :correctas="resultado.correctas"
          :gano="resultado.gano"
          @volver="volverAlInicio"
        />
      </Transition>
    </div>
  </main>
</template>

<style scoped>
.escenario {
  width: 100%;
  height: 100%;
  background-color: var(--azul-noche);
  background-size: cover;
  background-position: center;
}

/* El fondo queda fijo; si una pantalla no cabe (móvil, pantallas bajas), su contenido se desplaza. */
.escenario__contenido {
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
}

.escenario__contenido > * {
  width: 100%;
  min-height: 100%;
}
</style>
