<script setup lang="ts">
import { onMounted, ref } from 'vue'
import PalabrasFlotantes from './PalabrasFlotantes.vue'
import { IMAGENES, VIDEOS } from '../game/recursos'

const emit = defineEmits<{ continuar: [] }>()

const navbar = ref<HTMLElement | null>(null)
const altoNavbar = ref(0)

onMounted(() => {
  altoNavbar.value = navbar.value?.offsetHeight ?? 0
})
</script>

<template>
  <section class="intro">
    <video class="intro__video" :src="VIDEOS.hero" autoplay muted loop playsinline preload="auto" />
    <div class="intro__velo" />

    <PalabrasFlotantes :margen-superior="altoNavbar" />

    <header ref="navbar" class="navbar">
      <div class="navbar__marca">
        <img :src="IMAGENES.logoMinec" alt="Ministerio de Economía" />
        <button class="play" aria-label="Comenzar" title="Comenzar" @click="emit('continuar')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6.5v11l9-5.5z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  </section>
</template>

<style scoped>
.intro {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  background: #000;
}

.intro__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Efecto oscuro para que las frases se lean sobre el video */
.intro__velo {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at center, rgba(0, 10, 40, 0.35) 0%, rgba(0, 5, 25, 0.75) 100%),
    rgba(0, 0, 0, 0.3);
}

.navbar {
  --azul-navbar: #001861;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  /* Sólido arriba y desvanecido abajo, para que no se note el corte con el video */
  padding: clamp(10px, 1.6vh, 22px) clamp(16px, 2.5vw, 48px) clamp(36px, 6vh, 72px);
  background: linear-gradient(
    to bottom,
    var(--azul-navbar) 0%,
    var(--azul-navbar) 58%,
    rgba(0, 24, 97, 0.6) 80%,
    rgba(0, 24, 97, 0) 100%
  );
}

.navbar__marca {
  display: flex;
  align-items: center;
  gap: clamp(12px, 1.6vw, 28px);
}

/* El logo es azul sobre transparente: se vuelve blanco para el fondo azul */
.navbar__marca img {
  display: block;
  height: clamp(52px, 10vh, 124px);
  width: auto;
  filter: brightness(0) invert(1);
}

.play {
  display: grid;
  place-items: center;
  width: clamp(38px, 3.2vw, 56px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid #fff;
  color: #fff;
  animation: llamado 2.2s ease-in-out infinite;
  transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.play svg {
  width: 62%;
  height: 62%;
}

@keyframes llamado {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.55);
  }
  60% {
    box-shadow: 0 0 0 12px rgba(255, 255, 255, 0);
  }
}

@media (hover: hover) {
  .play:hover {
    background: #fff;
    color: var(--azul-navbar);
    transform: scale(1.08);
  }
}

@media (max-width: 760px) {
  .navbar__marca img {
    height: 48px;
  }
}
</style>
