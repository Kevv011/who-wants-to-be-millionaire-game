import datos from '../../docs/frases-sumamos-todos.json'

export interface Frase {
  texto: string
  tipo: 'frase' | 'palabra'
  destacada: boolean
}

const porTexto = new Map(datos.elementos.map((e) => [e.texto, e]))

/** Orden de aparición: ya viene repetido según el peso y mezclado (ver el JSON). */
export const secuenciaFrases: Frase[] = datos.secuencia.map((texto) => {
  const e = porTexto.get(texto)
  return {
    texto,
    tipo: e?.tipo === 'palabra' ? 'palabra' : 'frase',
    destacada: e?.destacada ?? false,
  }
})
