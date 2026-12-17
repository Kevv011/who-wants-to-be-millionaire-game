<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import LogoJuego from './LogoJuego.vue'
import { detenerTodo, reproducir } from '../game/audio'
import { PREGUNTAS_POR_RONDA } from '../game/preguntas'

const props = defineProps<{ correctas: number; gano: boolean }>()
const emit = defineEmits<{ volver: [] }>()

onMounted(() => reproducir(props.gano ? 'victoria' : 'despedida'))
onBeforeUnmount(detenerTodo)
</script>

<template>
  <section class="cierre">
    <LogoJuego class="cierre__logo" />

    <h1 class="cierre__titulo" :class="{ 'cierre__titulo--gano': gano }">
      {{ gano ? 'Felicitaciones' : 'Gracias por participar' }}
    </h1>
    <p class="cierre__resultado">
      Respuestas correctas: <strong>{{ correctas }}</strong> de {{ PREGUNTAS_POR_RONDA }}
    </p>

    <div class="cierre__accion linea">
      <button class="hexa volver" @click="emit('volver')">
        <span class="hexa__in">Volver al inicio</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.cierre {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5vh;
  padding: 4vh 2rem;
  text-align: center;
}

.cierre__logo {
  width: min(42vh, 60vw);
}

.cierre__titulo {
  margin: 1vh 0 0;
  font-size: clamp(2.2rem, 5vw, 5.5rem);
  line-height: 1.1;
  text-shadow: 0 0 24px rgba(79, 195, 255, 0.8);
}

.cierre__titulo--gano {
  color: var(--dorado);
  text-shadow: 0 0 28px rgba(255, 211, 77, 0.75);
  animation: brillo 1.6s ease-in-out infinite alternate;
}

@keyframes brillo {
  to {
    text-shadow: 0 0 48px rgba(255, 211, 77, 1);
    transform: scale(1.03);
  }
}

.cierre__resultado {
  margin: 0;
  font-size: clamp(1.3rem, 2.4vw, 2.6rem);
}

.cierre__resultado strong {
  color: var(--dorado);
}

.cierre__accion {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: 2vh;
}

.volver {
  min-width: clamp(220px, 20vw, 360px);
  font-size: clamp(1.1rem, 1.6vw, 1.9rem);
  font-weight: 600;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.volver .hexa__in {
  justify-content: center;
  padding-block: 0.7em;
}

@media (hover: hover) {
  .volver:hover {
    transform: scale(1.04);
    filter: brightness(1.2);
  }
}

@media (max-height: 560px) {
  .cierre {
    gap: 1.5vh;
    padding-block: 3vh;
  }

  .cierre__logo {
    width: min(34vh, 50vw);
  }

  .volver .hexa__in {
    padding-block: 0.45em;
  }
}

@media (max-width: 760px) {
  .cierre {
    padding-inline: 16px;
  }

  .cierre__logo {
    width: min(38vh, 70vw);
  }

  .volver {
    min-width: min(280px, 100%);
    font-size: 1.15rem;
  }
}
</style>
