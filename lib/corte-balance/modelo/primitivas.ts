import type { CajaModelo, ElementoForma, ElementoModelo, ElementoTexto } from '@/lib/types'

/**
 * Base del diseño de la presentación: medidas, colores, tipografía y el marco
 * común de las diapositivas de contenido (franja de color del capítulo, título
 * y pie). Coordenadas en pulgadas sobre 13,333 × 7,5.
 */

export const ANCHO = 13.333
export const ALTO = 7.5
export const MARGEN = 0.55
const ALTO_FRANJA = 1.2

/** Área útil entre la franja del título y el pie. */
export const AREA = { x: MARGEN, y: 1.45, w: ANCHO - MARGEN * 2, h: 5.45 }
/** Borde inferior del área útil. */
export const FONDO_AREA = AREA.y + AREA.h
/** Separación entre tarjetas vecinas. */
export const SEP = 0.2

export const BLANCO = 'FFFFFF'
export const TINTA = '0F172A'
export const COLOR_TEXTO = '334155'
export const COLOR_GRIS = '64748B'
export const LINEA = 'E2E8F0'
/** Fondo de las diapositivas de contenido: las tarjetas blancas resaltan encima. */
export const FONDO = 'F1F4F9'
/** Pista sobre la que se dibujan las barras. */
export const PISTA = 'E8ECF3'

/** Estados: solo para variaciones, resultados y avisos, nunca como color de serie. */
export const POSITIVO = '15803D'
export const POSITIVO_FONDO = 'DCFCE7'
export const NEGATIVO = 'B91C1C'
export const NEGATIVO_FONDO = 'FEE2E2'
export const AVISO = '92400E'
export const AVISO_FONDO = 'FEF3C7'

/** Un color por capítulo, para ubicarse de un vistazo. El de Balance es el color de marca. */
export const COLOR_INGRESOS = '0E9F6E'
export const COLOR_RRHH = '7447D6'
export const COLOR_EGRESOS = 'DC4A3D'
export const COLOR_CONCLUSION = '0B7C8F'

/**
 * Colores para distinguir secciones y series (orden fijo, validado para
 * daltonismo). Cada sección de egresos conserva el suyo en todo el informe.
 */
export const COLORES_CATEGORICOS = ['257DE0', 'F47230', '00B894', 'F2A600', 'EE7FAC', '008A17', '6A4CE2', 'EC4647']
export const COLOR_OTROS = '94A3B8'
export const colorDeSerie = (i: number) => COLORES_CATEGORICOS[i] ?? COLOR_OTROS

export interface Tema {
  /** Color de marca elegido en Opciones. */
  color: string
  /** Versión oscura para fondos a sangre (portada). */
  profundo: string
  fuente: string
}

const hex = (n: number) =>
  Math.round(Math.max(0, Math.min(255, n)))
    .toString(16)
    .padStart(2, '0')

const canales = (color: string) => {
  const c = color.replace('#', '')
  return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))
}

/** Mezcla un color con blanco (t > 0) o negro (t < 0). */
export function tono(color: string, t: number): string {
  const destino = t > 0 ? 255 : 0
  const k = Math.abs(t)
  return canales(color)
    .map(v => hex(v + (destino - v) * k))
    .join('')
    .toUpperCase()
}

const luminancia = (color: string) => {
  const [r, g, b] = canales(color)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

/** Color del texto que se lee encima de un fondo: blanco, o tinta si el fondo es claro. */
export const sobre = (fondo: string) => (luminancia(fondo) > 0.62 ? TINTA : BLANCO)
/** Texto secundario encima de un fondo de color. */
export const sobreSuave = (fondo: string) => (luminancia(fondo) > 0.62 ? tono(fondo, -0.6) : tono(fondo, 0.78))

export function crearTema(colorPrincipal: string, fuente: string): Tema {
  const valido = /^#?[0-9a-fA-F]{6}$/.test(colorPrincipal) ? colorPrincipal : '#1B3D8F'
  return { color: valido.replace('#', '').toUpperCase(), profundo: tono(valido, -0.42), fuente }
}

export const forma = (
  caja: CajaModelo,
  color: string,
  radio = 0,
  extra: Pick<ElementoForma, 'figura' | 'opacidad'> = {},
): ElementoForma => ({ tipo: 'forma', ...caja, color, radio, ...extra })

export const circulo = (cx: number, cy: number, r: number, color: string, opacidad?: number): ElementoForma =>
  forma({ x: cx - r, y: cy - r, w: r * 2, h: r * 2 }, color, 0, { figura: 'elipse', opacidad })

export const texto = (
  caja: CajaModelo,
  contenido: string | ElementoTexto['tramos'],
  opciones: Omit<ElementoTexto, 'tipo' | 'tramos' | keyof CajaModelo>,
): ElementoTexto => ({
  tipo: 'texto',
  ...caja,
  tramos: typeof contenido === 'string' ? [{ texto: contenido }] : contenido,
  ...opciones,
})

/** Rótulo chico en mayúsculas espaciadas ("ANEXO EGRESOS", "TOTAL DEL MES"). */
export const rotulo = (caja: CajaModelo, contenido: string, color: string, tamano = 10): ElementoTexto =>
  texto(caja, contenido.toUpperCase(), { tamano, negrita: true, color, espaciado: 1.2 })

/**
 * Tamaño de letra (pt) con el que un texto de una línea entra en `ancho`
 * pulgadas. Estimación conservadora (0,6 em por carácter) porque el archivo se
 * abre en programas y computadoras distintas.
 */
export function ajustar(contenido: string, ancho: number, max: number, min = 8): number {
  const cabe = Math.floor(((ancho * 72) / (Math.max(contenido.length, 1) * 0.6)) * 2) / 2
  return Math.max(min, Math.min(max, cabe))
}

/** Renglones que ocupa un párrafo de ese tamaño en ese ancho (estimado). */
export function renglones(contenido: string, ancho: number, tamano: number): number {
  // 0,56 em por carácter: deja margen para los cortes de palabra al final de cada renglón
  const porRenglon = Math.max(8, Math.floor((ancho * 72) / (tamano * 0.56)))
  return contenido.split('\n').reduce((a, parte) => a + Math.max(1, Math.ceil(parte.length / porRenglon)), 0)
}

/** Alto en pulgadas de `n` renglones de ese tamaño. */
export const altoDeRenglones = (n: number, tamano: number) => (n * tamano * 1.28) / 72

/** Tamaño de letra según el alto de fila de una lista. */
export const tamanoFila = (alto: number) =>
  alto >= 0.52 ? 13 : alto >= 0.42 ? 12 : alto >= 0.33 ? 11 : alto >= 0.27 ? 10 : 9

/**
 * Marco de las diapositivas de contenido: fondo claro y franja del color del
 * capítulo con su nombre y el título de la diapositiva.
 */
export function marco(color: string, capitulo: string, titulo: string): ElementoModelo[] {
  const ancho = ANCHO - MARGEN * 2
  return [
    forma({ x: 0, y: 0, w: ANCHO, h: ALTO }, FONDO),
    forma({ x: 0, y: 0, w: ANCHO, h: ALTO_FRANJA }, color),
    // Adorno: dos tramos apenas más oscuros en el extremo derecho de la franja (ahí va el número)
    forma({ x: ANCHO - 2.6, y: 0, w: 2.6, h: ALTO_FRANJA }, tono(color, -0.1)),
    forma({ x: ANCHO - 1.3, y: 0, w: 1.3, h: ALTO_FRANJA }, tono(color, -0.2)),
    rotulo({ x: MARGEN, y: 0.2, w: ancho - 2.8, h: 0.28 }, capitulo, sobreSuave(color), 10.5),
    texto({ x: MARGEN, y: 0.48, w: ancho - 2.8, h: 0.56 }, titulo, {
      tamano: ajustar(titulo, ancho - 2.8, 26, 16),
      negrita: true,
      color: sobre(color),
    }),
  ]
}

/** Pie: sucursal y período a la izquierda, número de diapositiva a la derecha (sobre la franja). */
export function pie(leyenda: string, numero: number, color: string): ElementoModelo[] {
  return [
    texto({ x: MARGEN, y: 7.03, w: 10, h: 0.3 }, leyenda, { tamano: 9, color: COLOR_GRIS }),
    texto({ x: ANCHO - 1.05, y: 0.35, w: 0.8, h: 0.5 }, String(numero).padStart(2, '0'), {
      tamano: 18,
      negrita: true,
      color: sobre(tono(color, -0.2)),
      alineacion: 'center',
    }),
  ]
}

/** "$ 57,6 M" / "$ 834 mil": importes redondeados para frases, etiquetas y gráficos. */
export function importeCorto(n: number, moneda: 'ARS' | 'USD'): string {
  const signo = n < 0 ? '-' : ''
  const abs = Math.abs(n)
  const simbolo = moneda === 'USD' ? 'US$' : '$'
  if (abs >= 1_000_000)
    return `${signo}${simbolo} ${(abs / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
  if (abs >= 1_000) return `${signo}${simbolo} ${Math.round(abs / 1_000).toLocaleString('es-AR')} mil`
  return `${signo}${simbolo} ${Math.round(abs)}`
}

export const porcentaje = (n: number, decimales = 1) =>
  `${n.toLocaleString('es-AR', { maximumFractionDigits: decimales })} %`

/** Qué parte es `valor` de `total`, ya formateada ("45,2 %"). */
export const parte = (valor: number, total: number) => (total > 0 ? porcentaje((valor / total) * 100) : '—')
