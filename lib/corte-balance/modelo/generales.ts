import { panel } from '@/lib/corte-balance/modelo/componentes'
import {
  ajustar,
  altoDeRenglones,
  ALTO,
  ANCHO,
  AREA,
  circulo,
  COLOR_CONCLUSION,
  COLOR_EGRESOS,
  COLOR_GRIS,
  COLOR_INGRESOS,
  COLOR_RRHH,
  forma,
  marco,
  renglones,
  rotulo,
  SEP,
  sobre,
  sobreSuave,
  texto,
  TINTA,
  tono,
  type Tema,
} from '@/lib/corte-balance/modelo/primitivas'
import type { DiapositivaModelo, ElementoModelo, OpcionesCorteBalance } from '@/lib/types'

/** Portada, índice, separadores de capítulo y cierre. */

export interface CapituloIndice {
  titulo: string
  color: string
  /** Nombres de las diapositivas del capítulo. */
  contenidos: string[]
}

const fondo = (color: string) => forma({ x: 0, y: 0, w: ANCHO, h: ALTO }, color)

/** Arcos concéntricos en la esquina inferior derecha: el motivo de las diapositivas a sangre. */
const arcos = (colores: [string, string, string], escala = 1): ElementoModelo[] =>
  [6.4, 4.7, 3.0].map((r, i) => circulo(ANCHO + 0.4, ALTO + 0.6, r * escala, colores[i]))

/** Tira con los colores de los capítulos: anticipa el código de color del informe. */
function tiraDeColores(tema: Tema): ElementoModelo[] {
  const colores = [COLOR_INGRESOS, COLOR_RRHH, COLOR_EGRESOS, tono(tema.color, 0.35), COLOR_CONCLUSION]
  const w = 0.62
  return colores.map((c, i) => forma({ x: 0.9 + i * (w + 0.08), y: 6.75, w, h: 0.1 }, c, 0.05))
}

export function portada(tema: Tema, opciones: OpcionesCorteBalance): DiapositivaModelo {
  const titulo = opciones.titulo
  return {
    id: 'portada',
    nombre: 'Portada',
    elementos: [
      fondo(tema.profundo),
      ...arcos([tono(tema.color, -0.32), tono(tema.color, -0.18), tema.color]),
      rotulo({ x: 0.9, y: 0.75, w: 6, h: 0.35 }, 'Informe de gestión', tono(tema.color, 0.72), 11),
      texto({ x: 0.9, y: 1.5, w: 7.8, h: 3.3 }, titulo, {
        tamano: titulo.length > 44 ? 40 : 54,
        negrita: true,
        color: 'FFFFFF',
        vertical: 'bottom',
      }),
      forma({ x: 0.9, y: 5.05, w: 0.9, h: 0.07 }, tono(tema.color, 0.45), 0.035),
      texto({ x: 0.9, y: 5.3, w: 7.8, h: 0.55 }, opciones.subtitulo, {
        tamano: ajustar(opciones.subtitulo, 7.8, 26, 14),
        negrita: true,
        color: 'FFFFFF',
      }),
      texto({ x: 0.9, y: 5.85, w: 7.8, h: 0.4 }, opciones.periodo, { tamano: 16, color: tono(tema.color, 0.72) }),
      ...tiraDeColores(tema),
    ],
  }
}

export function separador(c: CapituloIndice, numero: number, id: string): DiapositivaModelo {
  const visibles = c.contenidos.slice(0, 8)
  const xLista = 7.7
  return {
    id,
    nombre: c.titulo,
    elementos: [
      fondo(c.color),
      ...arcos([tono(c.color, -0.1), tono(c.color, -0.2), tono(c.color, -0.3)], 0.85),
      texto({ x: 0.9, y: 1.3, w: 5, h: 1.9 }, String(numero).padStart(2, '0'), {
        tamano: 110,
        negrita: true,
        color: sobreSuave(c.color),
        vertical: 'bottom',
      }),
      forma({ x: 0.9, y: 3.5, w: 0.9, h: 0.07 }, sobre(c.color), 0.035),
      texto({ x: 0.9, y: 3.75, w: 6.4, h: 2.2 }, c.titulo, {
        tamano: c.titulo.length > 24 ? 38 : 48,
        negrita: true,
        color: sobre(c.color),
        vertical: 'top',
      }),
      // Qué trae el capítulo, para saber qué viene
      ...(visibles.length > 1
        ? [
            rotulo({ x: xLista, y: 1.75, w: 5, h: 0.3 }, 'En este capítulo', sobreSuave(c.color), 10.5),
            ...visibles.flatMap((nombre, i): ElementoModelo[] => [
              circulo(xLista + 0.08, 2.47 + i * 0.46, 0.055, sobre(c.color)),
              texto({ x: xLista + 0.34, y: 2.25 + i * 0.46, w: 5, h: 0.44 }, nombre, {
                tamano: ajustar(nombre, 5, 16, 11),
                color: sobre(c.color),
              }),
            ]),
            ...(c.contenidos.length > visibles.length
              ? [
                  texto(
                    { x: xLista + 0.34, y: 2.25 + visibles.length * 0.46, w: 5, h: 0.44 },
                    `y ${c.contenidos.length - visibles.length} más`,
                    { tamano: 14, color: sobreSuave(c.color) },
                  ),
                ]
              : []),
          ]
        : []),
    ],
  }
}

export function indice(tema: Tema, capitulos: CapituloIndice[]): DiapositivaModelo {
  const n = Math.max(capitulos.length, 1)
  const w = Math.min(3.9, (AREA.w - SEP * (n - 1)) / n)
  const h = 4.9
  const y = AREA.y + 0.25
  const tarjetas = capitulos.flatMap((c, i): ElementoModelo[] => {
    const x = AREA.x + i * (w + SEP)
    const p = panel({ x, y, w, h })
    const lineas = c.contenidos.slice(0, 7)
    const resto = c.contenidos.length - lineas.length
    const tamanoTitulo = w < 2.7 ? 15 : 18
    const yLista = y + 1.3 + altoDeRenglones(renglones(c.titulo, p.dentro.w, tamanoTitulo * 1.15), tamanoTitulo) + 0.22
    // Todos los renglones de la tarjeta con la misma letra
    const tamanoLinea = Math.min(...lineas.map(nombre => ajustar(nombre, p.dentro.w - 0.2, 11.5, 8)), 11.5)
    return [
      ...p.elementos,
      forma({ x, y, w, h: 0.14 }, c.color, 0.07),
      texto({ x: p.dentro.x, y: y + 0.4, w: p.dentro.w, h: 0.75 }, String(i + 1).padStart(2, '0'), {
        tamano: 40,
        negrita: true,
        color: c.color,
      }),
      texto({ x: p.dentro.x, y: y + 1.3, w: p.dentro.w, h: yLista - y - 1.52 }, c.titulo, {
        tamano: tamanoTitulo,
        negrita: true,
        color: TINTA,
        vertical: 'top',
      }),
      ...[...lineas, ...(resto > 0 ? [`y ${resto} más`] : [])].map((nombre, j) =>
        texto({ x: p.dentro.x, y: yLista + j * 0.34, w: p.dentro.w, h: 0.32 }, `·  ${nombre}`, {
          tamano: tamanoLinea,
          color: COLOR_GRIS,
        }),
      ),
    ]
  })
  return {
    id: 'indice',
    nombre: 'Contenidos',
    franja: tema.color,
    elementos: [...marco(tema.color, 'Contenidos', 'Qué incluye este informe'), ...tarjetas],
  }
}

export function cierre(tema: Tema, opciones: OpcionesCorteBalance): DiapositivaModelo {
  return {
    id: 'cierre',
    nombre: 'Cierre',
    elementos: [
      fondo(tema.profundo),
      ...arcos([tono(tema.color, -0.32), tono(tema.color, -0.18), tema.color]),
      texto({ x: 0.9, y: 2.0, w: 8.5, h: 2.2 }, opciones.textoCierre, {
        tamano: opciones.textoCierre.length > 24 ? 44 : 72,
        negrita: true,
        color: 'FFFFFF',
        vertical: 'bottom',
      }),
      forma({ x: 0.9, y: 4.5, w: 0.9, h: 0.07 }, tono(tema.color, 0.45), 0.035),
      texto({ x: 0.9, y: 4.8, w: 8.5, h: 0.5 }, opciones.firmaCierre, { tamano: 20, negrita: true, color: 'FFFFFF' }),
      texto({ x: 0.9, y: 5.3, w: 8.5, h: 0.4 }, `${opciones.subtitulo} · ${opciones.periodo}`, {
        tamano: 14,
        color: tono(tema.color, 0.72),
      }),
      ...tiraDeColores(tema),
    ],
  }
}
