<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PantallaInicio from './components/PantallaInicio.vue'
import PantallaCuenta from './components/PantallaCuenta.vue'
import SesionPreguntas from './components/SesionPreguntas.vue'
import PantallaCierre from './components/PantallaCierre.vue'
import { cargaPreguntas } from './game/preguntas'
import { precargarSonidos } from './game/audio'
import { IMAGENES } from './game/recursos'

type Pantalla = 'inicio' | 'cuenta' | 'sesion' | 'cierre'

const pantalla = ref<Pantalla>('inicio')
const participante = ref<number | null>(null)
// Participantes que ya jugaron en esta sesión del navegador (se reinicia al recargar).
const jugados = ref<number[]>([])
const resultado = ref({ correctas: 0, gano: false })

const errores = cargaPreguntas.ok ? [] : cargaPreguntas.errores
const ronda = computed(() =>
  cargaPreguntas.ok && participante.value ? cargaPreguntas.rondas[participante.value - 1] : null,
)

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
  pantalla.value = 'inicio'
}

onMounted(precargarSonidos)
</script>

<template>
  <main class="escenario" :style="{ backgroundImage: `url(${IMAGENES.fondo})` }">
    <div class="escenario__contenido">
      <Transition name="pantalla" mode="out-in">
        <PantallaInicio
          v-if="pantalla === 'inicio'"
          :jugados="jugados"
          :errores="errores"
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
