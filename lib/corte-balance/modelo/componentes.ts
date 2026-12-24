import {
  ajustar,
  altoDeRenglones,
  AVISO,
  AVISO_FONDO,
  BLANCO,
  circulo,
  COLOR_GRIS,
  COLOR_TEXTO,
  forma,
  NEGATIVO,
  NEGATIVO_FONDO,
  PISTA,
  porcentaje,
  POSITIVO,
  POSITIVO_FONDO,
  renglones,
  rotulo,
  SEP,
  sobre,
  sobreSuave,
  texto,
  TINTA,
  tono,
} from '@/lib/corte-balance/modelo/primitivas'
import { etiquetaPeriodo } from '@/lib/corte-balance/valores'
import type { CajaModelo, ElementoModelo, TramoTexto } from '@/lib/types'

/** Piezas que se repiten en las diapositivas: paneles, tarjetas, chips y textos de lectura. */

const PAD = 0.26

export interface Panel {
  elementos: ElementoModelo[]
  /** Caja libre adentro del panel, debajo del título. */
  dentro: CajaModelo
}

/** Tarjeta blanca con título opcional en mayúsculas. */
export function panel(caja: CajaModelo, titulo = '', color = COLOR_GRIS): Panel {
  const arriba = titulo ? 0.64 : PAD
  const elementos: ElementoModelo[] = [forma(caja, BLANCO, 0.14)]
  if (titulo) elementos.push(rotulo({ x: caja.x + PAD, y: caja.y + 0.22, w: caja.w - PAD * 2, h: 0.28 }, titulo, color))
  return {
    elementos,
    dentro: { x: caja.x + PAD, y: caja.y + arriba, w: caja.w - PAD * 2, h: caja.h - arriba - PAD },
  }
}

/** Círculo de color con un signo adentro ("+", "−", "=", "%", "1"…). */
export function insignia(cx: number, cy: number, r: number, color: string, glifo: string, colorGlifo = sobre(color)) {
  return [
    circulo(cx, cy, r, color),
    texto({ x: cx - r, y: cy - r, w: r * 2, h: r * 2 }, glifo, {
      tamano: Math.round(r * 72 * (glifo.length > 1 ? 0.8 : 1.05)),
      negrita: true,
      color: colorGlifo,
      alineacion: 'center',
    }),
  ]
}

/** "**Gastos Fijos** pesa el 88 %" → tramos con la parte entre asteriscos en negrita. */
export function conNegritas(frase: string, color = TINTA): TramoTexto[] {
  return frase
    .split('**')
    .map((t, i) => (i % 2 ? { texto: t, negrita: true, color } : { texto: t }))
    .filter(t => t.texto)
}
const sinMarcas = (frase: string) => frase.replaceAll('**', '')

export interface DatosTarjeta {
  rotulo: string
  valor: string
  detalle?: string
  color: string
  /** Signo de la insignia. */
  glifo: string
  /** Fondo del color de la tarjeta (el número más importante). */
  destacada?: boolean
  colorValor?: string
  /** Tamaño del número, para igualarlo entre tarjetas vecinas. */
  tamanoValor?: number
}

export function tamanoValorTarjeta(valor: string, caja: { w: number; h: number }): number {
  return ajustar(valor, caja.w - PAD * 2, caja.h >= 1.5 ? 28 : 22, 12)
}

/** Tarjeta de indicador: insignia de color, rótulo, número grande y una línea de contexto. */
export function tarjeta(caja: CajaModelo, d: DatosTarjeta): ElementoModelo[] {
  const fondo = d.destacada ? d.color : BLANCO
  const ancho = caja.w - PAD * 2
  const r = 0.2
  return [
    forma(caja, fondo, 0.14),
    ...(d.destacada
      ? insignia(caja.x + PAD + r, caja.y + 0.24 + r, r, tono(d.color, 0.86), d.glifo, d.color)
      : insignia(caja.x + PAD + r, caja.y + 0.24 + r, r, d.color, d.glifo)),
    rotulo(
      { x: caja.x + PAD + r * 2 + 0.14, y: caja.y + 0.24, w: ancho - r * 2 - 0.14, h: r * 2 },
      d.rotulo,
      d.destacada ? sobreSuave(d.color) : COLOR_GRIS,
      ajustar(d.rotulo, (ancho - r * 2 - 0.14) * 0.72, 10, 7.5),
    ),
    texto({ x: caja.x + PAD, y: caja.y + 0.74, w: ancho, h: caja.h - 0.74 - (d.detalle ? 0.5 : 0.18) }, d.valor, {
      tamano: d.tamanoValor ?? tamanoValorTarjeta(d.valor, caja),
      negrita: true,
      color: d.colorValor ?? (d.destacada ? sobre(d.color) : TINTA),
    }),
    ...(d.detalle
      ? [
          texto({ x: caja.x + PAD, y: caja.y + caja.h - 0.52, w: ancho, h: 0.32 }, d.detalle, {
            tamano: ajustar(d.detalle, ancho, 11.5, 8.5),
            color: d.destacada ? sobreSuave(d.color) : COLOR_GRIS,
          }),
        ]
      : []),
  ]
}

/** Reparte tarjetas iguales a lo ancho de una caja, todas con el número del mismo tamaño. */
export function filaDeTarjetas(caja: CajaModelo, tarjetas: DatosTarjeta[]): ElementoModelo[] {
  const w = (caja.w - SEP * (tarjetas.length - 1)) / tarjetas.length
  const tamanoValor = Math.min(...tarjetas.map(t => tamanoValorTarjeta(t.valor, { w, h: caja.h })))
  return tarjetas.flatMap((t, i) => tarjeta({ ...caja, x: caja.x + i * (w + SEP), w }, { tamanoValor, ...t }))
}

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
/** "2026-10" → "Oct 26", para ejes de gráficos. */
export const mesCorto = (mes: string) => `${MESES_CORTOS[Number(mes.slice(5, 7)) - 1]} ${mes.slice(2, 4)}`

/** "noviembre", para armar frases. */
export const nombreMes = (mes: string) => etiquetaPeriodo(mes).split(' ')[0].toLowerCase()

/** "▼ 45,7 % menos que en noviembre": la variación dicha en palabras. */
export function fraseVariacion(pct: number, mesAnterior: string): string {
  if (pct === 0) return `= Igual que en ${nombreMes(mesAnterior)}`
  return `${pct > 0 ? '▲' : '▼'} ${porcentaje(Math.abs(pct))} ${pct > 0 ? 'más' : 'menos'} que en ${nombreMes(mesAnterior)}`
}

/** Colores de una variación de egresos: subir es la mala noticia. Gris si no llega al umbral. */
export function coloresVariacion(pct: number, umbral: number): { fondo: string; color: string } {
  if (Math.abs(pct) < umbral) return { fondo: PISTA, color: COLOR_TEXTO }
  return pct > 0 ? { fondo: NEGATIVO_FONDO, color: NEGATIVO } : { fondo: POSITIVO_FONDO, color: POSITIVO }
}

/** Píldora con la variación contra el mes anterior. Sin dato, no dibuja nada. */
export function chipVariacion(
  caja: CajaModelo,
  pct: number | null | undefined,
  umbral: number,
  mesAnterior: string,
): ElementoModelo[] {
  if (pct === null || pct === undefined) return []
  const { fondo, color } = coloresVariacion(pct, umbral)
  const frase = fraseVariacion(pct, mesAnterior)
  return [
    forma(caja, fondo, caja.h / 2),
    texto({ x: caja.x + 0.22, y: caja.y, w: caja.w - 0.44, h: caja.h }, frase, {
      tamano: ajustar(frase, caja.w - 0.44, 12.5, 9),
      negrita: true,
      color,
    }),
  ]
}

/**
 * Frases cortas que explican los números, cada una con su punto de color.
 * Achica la letra hasta que todas entren en la caja.
 */
export function vinetas(caja: CajaModelo, frases: string[], color: string, maximo = 13): ElementoModelo[] {
  if (frases.length === 0) return []
  const ancho = caja.w - 0.3
  const entre = 0.16
  const altoCon = (t: number) =>
    frases.reduce((a, f) => a + altoDeRenglones(renglones(sinMarcas(f), ancho, t), t), 0) + entre * (frases.length - 1)
  const tamano = [15, 14, 13, 12, 11, 10.5, 10, 9.5, 9].find(t => t <= maximo && altoCon(t) <= caja.h) ?? 9
  const elementos: ElementoModelo[] = []
  let y = caja.y
  for (const frase of frases) {
    const alto = altoDeRenglones(renglones(sinMarcas(frase), ancho, tamano), tamano)
    elementos.push(
      circulo(caja.x + 0.07, y + (tamano * 0.62) / 72, 0.055, color),
      texto({ x: caja.x + 0.3, y, w: ancho, h: alto }, conNegritas(frase), {
        tamano,
        color: COLOR_TEXTO,
        vertical: 'top',
      }),
    )
    y += alto + entre
  }
  return elementos
}

/** Panel "Lectura del mes": la explicación en palabras de lo que muestra la diapositiva. */
export function lectura(caja: CajaModelo, frases: string[], color: string, titulo = 'Lectura del mes', maximo = 15) {
  const p = panel(caja, titulo, color)
  return [...p.elementos, ...vinetas(p.dentro, frases, color, maximo)]
}

/** Recuadro ámbar para decir que falta un dato, sin mostrar un número engañoso. */
export function aviso(caja: CajaModelo, titulo: string, mensaje: string): ElementoModelo[] {
  return [
    forma(caja, AVISO_FONDO, 0.14),
    ...insignia(caja.x + PAD + 0.22, caja.y + caja.h / 2, 0.22, 'F59E0B', '!', BLANCO),
    texto({ x: caja.x + PAD + 0.62, y: caja.y + 0.16, w: caja.w - PAD * 2 - 0.62, h: 0.4 }, titulo, {
      tamano: 15,
      negrita: true,
      color: AVISO,
      vertical: 'bottom',
    }),
    texto({ x: caja.x + PAD + 0.62, y: caja.y + 0.6, w: caja.w - PAD * 2 - 0.62, h: caja.h - 0.76 }, mensaje, {
      tamano: 12,
      color: AVISO,
      vertical: 'top',
    }),
  ]
}

/** Etiqueta chica redondeada ("Fijo", "Variable"). */
export function etiqueta(caja: CajaModelo, contenido: string, color: string): ElementoModelo[] {
  return [
    forma(caja, tono(color, 0.86), caja.h / 2),
    texto(caja, contenido, { tamano: 8.5, negrita: true, color: tono(color, -0.35), alineacion: 'center' }),
  ]
}
