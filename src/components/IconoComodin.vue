<script setup lang="ts">
export type TipoComodin = 'cincuenta' | 'publico' | 'experto'

defineProps<{ tipo: TipoComodin }>()
</script>

<template>
  <span v-if="tipo === 'cincuenta'" class="texto">50:50</span>

  <!-- Público: tres personas -->
  <svg v-else-if="tipo === 'publico'" viewBox="0 0 64 40" class="svg">
    <g fill="#0b1a5c" stroke="#fff" stroke-width="2.2" stroke-linejoin="round">
      <circle cx="15" cy="12" r="5.5" />
      <path d="M4 34 q0 -13 11 -13 q11 0 11 13 z" />
      <circle cx="49" cy="12" r="5.5" />
      <path d="M38 34 q0 -13 11 -13 q11 0 11 13 z" />
      <circle cx="32" cy="10" r="7" />
      <path d="M18 38 q0 -17 14 -17 q14 0 14 17 z" />
    </g>
  </svg>

  <!-- Experto: teléfono fijo de oficina con cable en espiral -->
  <svg v-else viewBox="0 0 64 44" class="svg">
    <g fill="#0b1a5c" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
      <!-- cable en espiral -->
      <path
        fill="none"
        d="M13 17 c-6 0 -7 3 -3 4 c-6 1 -6 4 -2 5 c-6 1 -6 4 -2 5 c-6 1 -5 4 -1 5 c-3 1 -3 3 0 3 h5"
      />
      <!-- base -->
      <path d="M20 21 h24 l8 17 a2.5 2.5 0 0 1 -2.3 3.5 h-35.4 a2.5 2.5 0 0 1 -2.3 -3.5 z" />
      <!-- teclado -->
      <g fill="#fff" stroke="none">
        <circle cx="27" cy="28" r="1.4" /><circle cx="32" cy="28" r="1.4" /><circle cx="37" cy="28" r="1.4" />
        <circle cx="26" cy="33" r="1.4" /><circle cx="32" cy="33" r="1.4" /><circle cx="38" cy="33" r="1.4" />
      </g>
      <!-- auricular -->
      <path d="M8 15 q1 -10 14 -11 h20 q13 1 14 11 v1.5 a2 2 0 0 1 -2 2 h-7 a2 2 0 0 1 -2 -2 v-3.5 h-20 v3.5 a2 2 0 0 1 -2 2 h-7 a2 2 0 0 1 -2 -2 z" />
    </g>
  </svg>
</template>

<style scoped>
.texto {
  font-size: 1em;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.svg {
  width: 62%;
  height: auto;
  display: block;
}
</style>
