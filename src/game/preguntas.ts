import datos from '../../docs/preguntas.json'

export type OpcionId = 'A' | 'B' | 'C' | 'D'
export type Dificultad = 'facil' | 'intermedia' | 'dificil'

export interface Opcion {
  id: OpcionId
  texto: string
}

export interface Pregunta {
  id: string
  numero: number
  dificultad: Dificultad
  pregunta: string
  opciones: Opcion[]
  respuestaCorrecta: OpcionId
}

export interface Ronda {
  ronda: number
  concursante: number
  preguntas: Pregunta[]
}

export const TOTAL_RONDAS = 3
export const PREGUNTAS_POR_RONDA = 10
const IDS_OPCIONES: OpcionId[] = ['A', 'B', 'C', 'D']

export type ResultadoCarga =
  | { ok: true; rondas: Ronda[] }
  | { ok: false; errores: string[] }

/** RN-25: verifica la estructura de preguntas.json antes de dejar empezar el juego. */
export function validarPreguntas(entrada: unknown): ResultadoCarga {
  const errores: string[] = []
  const rondas = (entrada as { rondas?: unknown })?.rondas

  if (!Array.isArray(rondas)) {
    return { ok: false, errores: ['El archivo no tiene una lista "rondas".'] }
  }
  if (rondas.length !== TOTAL_RONDAS) {
    errores.push(`Se esperaban ${TOTAL_RONDAS} rondas y hay ${rondas.length}.`)
  }

  rondas.forEach((ronda: Ronda, i) => {
    const etiqueta = `Ronda ${i + 1}`
    if (!Array.isArray(ronda?.preguntas)) {
      errores.push(`${etiqueta}: no tiene lista de preguntas.`)
      return
    }
    if (ronda.preguntas.length !== PREGUNTAS_POR_RONDA) {
      errores.push(`${etiqueta}: se esperaban ${PREGUNTAS_POR_RONDA} preguntas y hay ${ronda.preguntas.length}.`)
    }
    ronda.preguntas.forEach((p, j) => {
      const id = p?.id ?? `${etiqueta}, pregunta ${j + 1}`
      if (!p?.pregunta?.trim()) errores.push(`${id}: falta el enunciado.`)
      const ids = Array.isArray(p?.opciones) ? p.opciones.map((o) => o?.id) : []
      if (ids.length !== 4 || IDS_OPCIONES.some((x, k) => ids[k] !== x)) {
        errores.push(`${id}: debe tener 4 opciones A, B, C y D.`)
      } else if (p.opciones.some((o) => !o.texto?.trim())) {
        errores.push(`${id}: hay una opción sin texto.`)
      }
      if (!ids.includes(p?.respuestaCorrecta)) {
        errores.push(`${id}: la respuesta correcta "${p?.respuestaCorrecta}" no está entre las opciones.`)
      }
    })
  })

  return errores.length ? { ok: false, errores } : { ok: true, rondas: rondas as Ronda[] }
}

export const cargaPreguntas = validarPreguntas(datos)
