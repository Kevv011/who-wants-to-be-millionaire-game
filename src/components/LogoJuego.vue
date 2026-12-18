<script setup lang="ts">
import { IMAGENES } from '../game/recursos'

defineProps<{ tenue?: boolean }>()
</script>

<template>
  <div class="logo" :class="{ 'logo--tenue': tenue }" aria-hidden="true">
    <img :src="IMAGENES.logoJuego" alt="" draggable="false" />
  </div>
</template>

<style scoped>
/* La imagen trae fondo (no es transparente): se recorta al círculo del logo. */
.logo {
  aspect-ratio: 1;
  filter: drop-shadow(0 0 1.4vmin #4fc3ff) drop-shadow(0 0 4vmin rgba(60, 140, 255, 0.55));
  transition: opacity 5s ease, filter 5s ease;
}

.logo img {
  display: block;
  width: 100%;
  height: 100%;
  clip-path: ellipse(44.4% 45.6% at 50.1% 49.8%);
  user-select: none;
}

.logo--tenue {
  opacity: 0.14;
  filter: none;
}
</style>
