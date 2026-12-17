<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import LogoJuego from './LogoJuego.vue'

const emit = defineEmits<{ fin: [] }>()

const restante = ref(5)
let intervalo: number | undefined

onMounted(() => {
  intervalo = window.setInterval(() => {
    if (restante.value > 1) {
      restante.value--
    } else {
      clearInterval(intervalo)
      emit('fin')
    }
  }, 1000)
})

onBeforeUnmount(() => clearInterval(intervalo))
</script>

<template>
  <section class="cuenta">
    <LogoJuego tenue class="cuenta__logo" />
    <p class="cuenta__texto">
      Iniciando en
      <Transition name="numero" mode="out-in">
        <span :key="restante" class="cuenta__numero">{{ restante }}</span>
      </Transition>
    </p>
  </section>
</template>

<style scoped>
.cuenta {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  display: grid;
  place-items: center;
}

.cuenta__logo {
  position: absolute;
  width: min(85vh, 85vw);
}

.cuenta__texto {
  position: relative;
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 0.35em;
  padding: 0 16px;
  font-size: clamp(2.2rem, 6vw, 6rem);
  font-weight: 700;
  text-shadow: 0 0 24px rgba(79, 195, 255, 0.8);
}

.cuenta__numero {
  display: inline-block;
  min-width: 1ch;
  color: var(--dorado);
}

.numero-enter-active {
  transition: transform 0.35s cubic-bezier(0.2, 1.6, 0.4, 1), opacity 0.35s;
}

.numero-leave-active {
  transition: opacity 0.15s;
}

.numero-enter-from {
  transform: scale(1.8);
  opacity: 0;
}

.numero-leave-to {
  opacity: 0;
}
</style>
