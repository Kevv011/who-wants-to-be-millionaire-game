import { recurso } from './recursos'

const ARCHIVOS = {
  introduccion: 'introduction.mp3',
  beep: 'beep-for-comodin.mp3',
  inicioPregunta: 'question-start.mp3',
  progresoPregunta: 'question-progress.mp3',
  respuestaDefinitiva: 'respuesta-definitiva-sound.mp3',
  correcta: 'correct-answer.mp3',
  incorrecta: 'wrong-answer.mp3',
  publico: 'ask-public-comodin.mp3',
  experto: 'phone-advantage.mp3',
  victoria: 'win-sound.mp3',
  despedida: 'goodbye.mp3',
} as const

export type Sonido = keyof typeof ARCHIVOS

interface Reproduccion {
  sonido: Sonido
  terminar: () => void
}

const elementos = new Map<Sonido, HTMLAudioElement>()
const activas = new Set<Reproduccion>()

function elemento(sonido: Sonido): HTMLAudioElement {
  let el = elementos.get(sonido)
  if (!el) {
    el = new Audio(recurso(`sounds/${ARCHIVOS[sonido]}`))
    el.preload = 'auto'
    elementos.set(sonido, el)
  }
  return el
}

export function precargarSonidos() {
  ;(Object.keys(ARCHIVOS) as Sonido[]).forEach(elemento)
}

/**
 * Llamar dentro de un clic. Algunos navegadores (Safari en iPhone) solo dejan sonar
 * un audio si antes se reprodujo durante un gesto del usuario; aquí se "despierta"
 * cada uno en silencio para que después suenen solos (p. ej. tras la cuenta regresiva).
 */
export function desbloquearAudio(excepto: Sonido[] = []) {
  ;(Object.keys(ARCHIVOS) as Sonido[])
    .filter((s) => !excepto.includes(s))
    .forEach((s) => {
      const el = elemento(s)
      if (!el.paused) return
      el.muted = true
      el.play()
        .then(() => {
          // Si mientras tanto alguien empezó a reproducirlo de verdad, no se toca.
          if ([...activas].some((r) => r.sonido === s)) return
          el.pause()
          el.currentTime = 0
        })
        .catch(() => {})
        .finally(() => {
          el.muted = false
        })
    })
}

/**
 * Reproduce un sonido desde el inicio. La promesa se resuelve cuando el sonido
 * termina, cuando se cumple `maxMs` o cuando se detiene; nunca se rechaza.
 */
export function reproducir(sonido: Sonido, opciones: { maxMs?: number; bucle?: boolean } = {}): Promise<void> {
  detener(sonido)
  const el = elemento(sonido)
  el.loop = !!opciones.bucle
  el.currentTime = 0

  return new Promise((resolve) => {
    let temporizador: number | undefined
    const rep: Reproduccion = {
      sonido,
      terminar() {
        if (!activas.delete(rep)) return
        clearTimeout(temporizador)
        el.removeEventListener('ended', rep.terminar)
        el.pause()
        resolve()
      },
    }
    activas.add(rep)
    el.addEventListener('ended', rep.terminar)
    if (opciones.maxMs) temporizador = window.setTimeout(rep.terminar, opciones.maxMs)
    // Si el navegador no puede reproducir, se respeta igual la duración para no romper el flujo.
    el.play().catch(() => {
      if (!opciones.maxMs) rep.terminar()
    })
  })
}

export function detener(sonido: Sonido) {
  activas.forEach((rep) => rep.sonido === sonido && rep.terminar())
}

export function detenerTodo() {
  activas.forEach((rep) => rep.terminar())
}

export const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
