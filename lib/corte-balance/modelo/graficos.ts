import {
  ajustar,
  circulo,
  COLOR_GRIS,
  forma,
  importeCorto,
  LINEA,
  PISTA,
  tamanoFila,
  texto,
  TINTA,
  tono,
} from '@/lib/corte-balance/modelo/primitivas'
import type { CajaModelo, ElementoModelo } from '@/lib/types'

/**
 * Gráficos dibujados con formas y textos (barras, proporciones, columnas).
 * No son gráficos nativos: así se ven igual en cualquier programa.
 */

export interface FilaBarra {
  nombre: string
  /** Magnitud que define el largo de la barra. */
  valor: number
  /** Importe ya formateado. */
  texto: string
  /** Dato secundario a la derecha ("45,2 %"). */
  secundario?: string
  color?: string
}

interface OpcionesFilasBarras {
  anchoNombre: number
  anchoTexto: number
  anchoSecundario?: number
  altoMax?: number
  /** Color de las barras que no traen el suyo. */
  color: string
  /** Punto del color de la fila antes del nombre (cuando el color identifica a la sección). */
  conPunto?: boolean
  /** Número de orden antes del nombre. */
  numerar?: boolean
}

/** Ranking con barras horizontales gruesas: nombre, barra, importe y dato secundario. */
export function filasBarras(caja: CajaModelo, filas: FilaBarra[], o: OpcionesFilasBarras): ElementoModelo[] {
  if (filas.length === 0) return []
  // Con pocas filas, cada una puede ser más alta y con letra más grande
  const alto = Math.min(o.altoMax ?? (filas.length <= 4 ? 0.8 : 0.62), caja.h / filas.length)
  const tamano = alto >= 0.7 ? 14 : tamanoFila(alto)
  const sangria = o.conPunto ? 0.26 : o.numerar ? 0.42 : 0
  const anchoSec = o.anchoSecundario ?? 0
  const xBarra = caja.x + o.anchoNombre + 0.15
  const anchoBarra = caja.w - o.anchoNombre - o.anchoTexto - anchoSec - 0.3
  const max = Math.max(...filas.map(f => f.valor), 0)
  const grosor = Math.min(0.3, alto * 0.4)
  // Todos los nombres con la misma letra: la del que menos lugar tiene
  const tamanoNombre = Math.min(...filas.map(f => ajustar(f.nombre, o.anchoNombre - sangria, tamano, 8)))
  const elementos: ElementoModelo[] = []

  filas.forEach((f, i) => {
    const y = caja.y + i * alto
    const color = f.color ?? o.color
    const yBarra = y + (alto - grosor) / 2
    const largo = max > 0 && f.valor > 0 ? Math.max(0.06, (f.valor / max) * anchoBarra) : 0
    const tinta = f.valor > 0 ? TINTA : COLOR_GRIS
    if (i > 0) elementos.push(forma({ x: caja.x, y, w: caja.w, h: 0.01 }, LINEA))
    if (o.conPunto) elementos.push(circulo(caja.x + 0.09, y + alto / 2, 0.075, color))
    if (o.numerar) {
      elementos.push(
        texto({ x: caja.x, y, w: 0.34, h: alto }, String(i + 1), { tamano, negrita: true, color: COLOR_GRIS }),
      )
    }
    elementos.push(
      texto({ x: caja.x + sangria, y, w: o.anchoNombre - sangria, h: alto }, f.nombre, {
        tamano: tamanoNombre,
        color: tinta,
      }),
      forma({ x: xBarra, y: yBarra, w: anchoBarra, h: grosor }, PISTA, grosor / 2),
    )
    if (largo > 0) elementos.push(forma({ x: xBarra, y: yBarra, w: largo, h: grosor }, color, grosor / 2))
    elementos.push(
      texto({ x: xBarra + anchoBarra + 0.15, y, w: o.anchoTexto, h: alto }, f.texto, {
        tamano: ajustar(f.texto, o.anchoTexto, tamano, 8),
        negrita: true,
        color: tinta,
        alineacion: 'right',
      }),
    )
    if (anchoSec && f.secundario !== undefined) {
      elementos.push(
        texto({ x: caja.x + caja.w - anchoSec, y, w: anchoSec, h: alto }, f.secundario, {
          tamano,
          color: COLOR_GRIS,
          alineacion: 'right',
        }),
      )
    }
  })
  return elementos
}

export interface ParteProporcion {
  valor: number
  color: string
}

/** Barra partida en tramos proporcionales ("de cada $ 100, tanto fue a cada cosa"). */
export function barraProporcion(caja: CajaModelo, partes: ParteProporcion[]): ElementoModelo[] {
  const visibles = partes.filter(p => p.valor > 0)
  const total = visibles.reduce((a, p) => a + p.valor, 0)
  if (total <= 0) return [forma(caja, PISTA, caja.h / 2)]
  const hueco = 0.03
  const util = caja.w - hueco * (visibles.length - 1)
  let x = caja.x
  return visibles.map(p => {
    const w = Math.max(0.03, (p.valor / total) * util)
    const tramo = forma({ x, y: caja.y, w, h: caja.h }, p.color, 0.06)
    x += w + hueco
    return tramo
  })
}

export interface ItemLeyenda {
  nombre: string
  color: string
  texto?: string
  secundario?: string
}

/** Lista con punto de color, nombre y valor: la referencia de una barra de proporción o un gráfico. */
export function leyenda(caja: CajaModelo, items: ItemLeyenda[], altoMax = 0.44): ElementoModelo[] {
  if (items.length === 0) return []
  const alto = Math.min(altoMax, caja.h / items.length)
  const tamano = tamanoFila(alto)
  const anchoSec = items.some(i => i.secundario) ? 0.85 : 0
  const anchoTexto = items.some(i => i.texto) ? Math.min(1.5, caja.w * 0.28) : 0
  const anchoNombre = caja.w - 0.28 - anchoTexto - anchoSec
  const tamanoNombre = Math.min(...items.map(i => ajustar(i.nombre, anchoNombre, tamano, 8)))
  return items.flatMap((item, i) => {
    const y = caja.y + i * alto
    return [
      ...(i > 0 ? [forma({ x: caja.x, y, w: caja.w, h: 0.01 }, LINEA)] : []),
      circulo(caja.x + 0.09, y + alto / 2, 0.075, item.color),
      texto({ x: caja.x + 0.28, y, w: anchoNombre, h: alto }, item.nombre, {
        tamano: tamanoNombre,
        color: TINTA,
      }),
      ...(item.texto
        ? [
            texto({ x: caja.x + 0.28 + anchoNombre, y, w: anchoTexto, h: alto }, item.texto, {
              tamano,
              negrita: true,
              color: TINTA,
              alineacion: 'right' as const,
            }),
          ]
        : []),
      ...(item.secundario
        ? [
            texto({ x: caja.x + caja.w - anchoSec, y, w: anchoSec, h: alto }, item.secundario, {
              tamano,
              color: COLOR_GRIS,
              alineacion: 'right' as const,
            }),
          ]
        : []),
    ]
  })
}

export interface SerieColumnas {
  color: string
  valores: number[]
}

interface OpcionesColumnas {
  moneda: 'ARS' | 'USD'
  /** Columna que se destaca (el mes del informe): las demás van atenuadas. */
  resaltar?: number
  /** Formato de la etiqueta de arriba; por defecto el importe corto. */
  formatear?: (n: number) => string
}

/** Columnas apiladas con el total arriba y la categoría abajo. */
export function columnas(
  caja: CajaModelo,
  categorias: string[],
  series: SerieColumnas[],
  o: OpcionesColumnas,
): ElementoModelo[] {
  const n = categorias.length
  if (n === 0) return []
  const totales = categorias.map((_, i) => series.reduce((a, s) => a + Math.max(0, s.valores[i] ?? 0), 0))
  const max = Math.max(...totales, 0)
  const altoRotulo = 0.3
  const base = caja.y + caja.h - altoRotulo
  const altoMax = caja.h - altoRotulo * 2 - 0.04
  const paso = caja.w / n
  const ancho = Math.min(paso * 0.64, 1.5)
  const tamano = paso >= 1.2 ? 11 : paso >= 0.8 ? 10 : 9
  const formatear = o.formatear ?? ((v: number) => importeCorto(v, o.moneda))
  const elementos: ElementoModelo[] = [forma({ x: caja.x, y: base, w: caja.w, h: 0.012 }, LINEA)]

  categorias.forEach((categoria, i) => {
    const x = caja.x + i * paso + (paso - ancho) / 2
    const destacada = o.resaltar === undefined || o.resaltar === i
    let y = base
    for (const s of series) {
      const valor = Math.max(0, s.valores[i] ?? 0)
      if (max <= 0 || valor <= 0) continue
      const h = (valor / max) * altoMax
      y -= h
      // Un pelo de separación entre tramos apilados
      elementos.push(
        forma(
          { x, y: y + 0.01, w: ancho, h: Math.max(0.02, h - 0.02) },
          destacada ? s.color : tono(s.color, 0.5),
          Math.min(0.05, h / 2),
        ),
      )
    }
    elementos.push(
      texto({ x: x - 0.3, y: y - altoRotulo, w: ancho + 0.6, h: altoRotulo }, formatear(totales[i]), {
        tamano,
        negrita: true,
        color: destacada ? TINTA : COLOR_GRIS,
        alineacion: 'center',
      }),
      texto({ x: caja.x + i * paso, y: base + 0.04, w: paso, h: altoRotulo - 0.04 }, categoria, {
        tamano: ajustar(categoria, paso - 0.06, tamano, 7),
        negrita: destacada && o.resaltar !== undefined,
        color: destacada ? TINTA : COLOR_GRIS,
        alineacion: 'center',
      }),
    )
  })
  return elementos
}
