import { coloresVariacion, lectura, mesCorto, panel } from '@/lib/corte-balance/modelo/componentes'
import type { ContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { barraProporcion, columnas, filasBarras, leyenda } from '@/lib/corte-balance/modelo/graficos'
import { lecturaComparativo, lecturaEvolucion, lecturaProveedores } from '@/lib/corte-balance/modelo/lecturas'
import {
  ajustar,
  AREA,
  circulo,
  COLOR_EGRESOS,
  COLOR_GRIS,
  COLOR_OTROS,
  FONDO_AREA,
  forma,
  importeCorto,
  LINEA,
  marco,
  parte,
  PISTA,
  porcentaje,
  rotulo,
  SEP,
  tamanoFila,
  texto,
  TINTA,
} from '@/lib/corte-balance/modelo/primitivas'
import { etiquetaPeriodo, formatearImporte } from '@/lib/corte-balance/valores'
import type { DiapositivaModelo, ElementoModelo } from '@/lib/types'

/** Diapositivas de análisis de egresos: comparativo, evolución y proveedores. */

const CAPITULO = 'Anexo Egresos'
const COLOR_ANTERIOR = 'CBD5E1'
const COLOR_BANCO = '257DE0'
const COLOR_EFECTIVO = '00B894'

export function comparativoEgresos(c: ContextoModelo): DiapositivaModelo | null {
  const { d, moneda } = c
  const a = d.analisis
  const umbral = d.borrador.opciones.umbralVariacionPct
  const filas = a.comparativo.filter(x => x.actual !== 0 || (x.anterior ?? 0) !== 0)
  if (filas.length === 0 || filas.every(x => x.anterior === null)) return null
  const m = (n: number | null) => (n === null ? '—' : formatearImporte(n, moneda))
  const totalActual = filas.reduce((s, x) => s + x.actual, 0)
  const totalAnterior = filas.reduce((s, x) => s + (x.anterior ?? 0), 0)
  const todas = [
    ...filas.map(x => ({ ...x, color: c.colorSeccion(x.id), esTotal: false })),
    {
      id: 'total',
      nombre: 'Total egresos',
      actual: totalActual,
      anterior: totalAnterior,
      variacionPct: totalAnterior ? ((totalActual - totalAnterior) / totalAnterior) * 100 : null,
      color: TINTA,
      esTotal: true,
    },
  ]

  const anchoTabla = 8.6
  const p = panel({ x: AREA.x, y: AREA.y, w: anchoTabla, h: AREA.h })
  const col = { nombre: 2.55, barras: 1.2, importe: 1.42, chip: 1.05 }
  const xBarras = p.dentro.x + col.nombre + 0.1
  const xAnterior = xBarras + col.barras + 0.1
  const xActual = xAnterior + col.importe + 0.1
  const xChip = p.dentro.x + p.dentro.w - col.chip
  const yFilas = p.dentro.y + 0.42
  const alto = Math.min(0.5, (p.dentro.h - 0.42 - 0.34) / todas.length)
  const tamano = Math.min(11, tamanoFila(alto))
  const max = Math.max(...filas.flatMap(x => [x.actual, x.anterior ?? 0]), 0)
  const largo = (v: number) => (max > 0 && v > 0 ? Math.max(0.04, (v / max) * col.barras) : 0)
  const encabezado = (x: number, w: number, contenido: string): ElementoModelo =>
    texto({ x, y: p.dentro.y, w, h: 0.34 }, contenido.toUpperCase(), {
      tamano: 8.5,
      negrita: true,
      color: COLOR_GRIS,
      alineacion: 'right',
      espaciado: 0.8,
    })

  const elementos: ElementoModelo[] = [
    ...marco(COLOR_EGRESOS, CAPITULO, `¿Cómo cambió frente a ${etiquetaPeriodo(a.mesAnterior)}?`),
    ...p.elementos,
    rotulo({ x: p.dentro.x, y: p.dentro.y, w: col.nombre, h: 0.34 }, 'Sección', COLOR_GRIS, 8.5),
    encabezado(xAnterior, col.importe, etiquetaPeriodo(a.mesAnterior)),
    encabezado(xActual, col.importe, etiquetaPeriodo(d.mes)),
    encabezado(xChip, col.chip, 'Variación'),
  ]
  todas.forEach((f, i) => {
    const y = yFilas + i * alto
    const grosor = Math.min(0.1, alto * 0.22)
    if (f.esTotal)
      elementos.push(forma({ x: p.dentro.x - 0.1, y: y + 0.03, w: p.dentro.w + 0.2, h: alto - 0.06 }, PISTA, 0.08))
    else if (i > 0) elementos.push(forma({ x: p.dentro.x, y, w: p.dentro.w, h: 0.01 }, LINEA))
    if (!f.esTotal) {
      elementos.push(
        circulo(p.dentro.x + 0.09, y + alto / 2, 0.075, f.color),
        // Arriba el mes anterior (gris), abajo el mes del informe (color de la sección)
        ...(largo(f.anterior ?? 0)
          ? [
              forma(
                { x: xBarras, y: y + alto / 2 - grosor - 0.015, w: largo(f.anterior ?? 0), h: grosor },
                COLOR_ANTERIOR,
                grosor / 2,
              ),
            ]
          : []),
        ...(largo(f.actual)
          ? [forma({ x: xBarras, y: y + alto / 2 + 0.015, w: largo(f.actual), h: grosor }, f.color, grosor / 2)]
          : []),
      )
    }
    const sangria = f.esTotal ? 0 : 0.26
    elementos.push(
      texto({ x: p.dentro.x + sangria, y, w: col.nombre - sangria, h: alto }, f.nombre, {
        tamano: ajustar(f.nombre, col.nombre - sangria, tamano, 8),
        negrita: f.esTotal,
        color: TINTA,
      }),
      texto({ x: xAnterior, y, w: col.importe, h: alto }, m(f.anterior), {
        tamano: ajustar(m(f.anterior), col.importe, tamano, 8),
        negrita: f.esTotal,
        color: COLOR_GRIS,
        alineacion: 'right',
      }),
      texto({ x: xActual, y, w: col.importe, h: alto }, m(f.actual), {
        tamano: ajustar(m(f.actual), col.importe, tamano, 8),
        negrita: true,
        color: TINTA,
        alineacion: 'right',
      }),
    )
    const pct = f.variacionPct
    if (pct === null) {
      elementos.push(
        texto({ x: xChip, y, w: col.chip, h: alto }, '—', { tamano, color: COLOR_GRIS, alineacion: 'right' }),
      )
    } else {
      const { fondo, color } = coloresVariacion(pct, umbral)
      const altoChip = Math.min(0.3, alto - 0.1)
      elementos.push(
        forma({ x: xChip, y: y + (alto - altoChip) / 2, w: col.chip, h: altoChip }, fondo, altoChip / 2),
        texto(
          { x: xChip, y, w: col.chip, h: alto },
          `${pct > 0 ? '▲' : pct < 0 ? '▼' : '='} ${porcentaje(Math.abs(pct))}`,
          {
            tamano: Math.min(10.5, tamano),
            negrita: true,
            color,
            alineacion: 'center',
          },
        ),
      )
    }
  })
  elementos.push(
    texto(
      { x: p.dentro.x, y: p.dentro.y + p.dentro.h - 0.26, w: p.dentro.w, h: 0.26 },
      `Barra gris: ${etiquetaPeriodo(a.mesAnterior)}. Barra de color: ${etiquetaPeriodo(d.mes)}. Valores según el sistema, sin ajustes manuales.`,
      { tamano: 9, cursiva: true, color: COLOR_GRIS },
    ),
    ...lectura(
      { x: AREA.x + anchoTabla + SEP, y: AREA.y, w: AREA.w - anchoTabla - SEP, h: AREA.h },
      [...lecturaComparativo(a, moneda), `Verde: bajó ${umbral} % o más. Rojo: subió ${umbral} % o más.`],
      COLOR_EGRESOS,
    ),
  )
  return { id: 'egresos-comparativo', nombre: 'Egresos · Comparativo', franja: COLOR_EGRESOS, elementos }
}

export function evolucionEgresos(c: ContextoModelo): DiapositivaModelo | null {
  const { d, moneda } = c
  const ev = d.analisis.evolucion
  const mesesConDatos = ev.meses.filter((_, i) => ev.series.some(s => s.valores[i] > 0))
  if (mesesConDatos.length < 2) return null
  const desde = ev.meses.indexOf(mesesConDatos[0])
  const meses = ev.meses.slice(desde)
  const propias = ev.series
    .map(s => ({ id: s.id, nombre: s.nombre, color: c.colorSeccion(s.id), valores: s.valores.slice(desde) }))
    .filter(s => s.valores.some(v => v > 0))
  // Las secciones sin color propio (más de ocho) van juntas en "Otras"
  const conColor = propias.filter(s => s.color !== COLOR_OTROS)
  const sinColor = propias.filter(s => s.color === COLOR_OTROS)
  const series = [
    ...conColor,
    ...(sinColor.length
      ? [
          {
            id: 'otras',
            nombre: sinColor.length === 1 ? sinColor[0].nombre : 'Otras secciones',
            color: COLOR_OTROS,
            valores: meses.map((_, i) => sinColor.reduce((a, s) => a + s.valores[i], 0)),
          },
        ]
      : []),
  ]
  const totales = meses.map((_, i) => series.reduce((a, s) => a + s.valores[i], 0))
  const ultimo = meses.length - 1
  const delMes = series.filter(s => s.valores[ultimo] > 0).sort((x, y) => y.valores[ultimo] - x.valores[ultimo])

  const anchoGrafico = 8.2
  const p = panel({ x: AREA.x, y: AREA.y, w: anchoGrafico, h: AREA.h }, 'Egresos por mes, por sección')
  const x = AREA.x + anchoGrafico + SEP
  const w = AREA.x + AREA.w - x
  const altoLeyenda = Math.min(AREA.h - 2.1, 0.64 + 0.26 + Math.max(delMes.length, 1) * 0.38)
  const ref = panel({ x, y: AREA.y, w, h: altoLeyenda }, `Secciones en ${mesCorto(meses[ultimo])}`)
  return {
    id: 'egresos-evolucion',
    nombre: 'Egresos · Evolución',
    franja: COLOR_EGRESOS,
    elementos: [
      ...marco(COLOR_EGRESOS, CAPITULO, '¿Cómo viene el gasto en los últimos meses?'),
      ...p.elementos,
      ...columnas({ ...p.dentro, h: p.dentro.h - 0.3 }, meses.map(mesCorto), series, { moneda, resaltar: ultimo }),
      texto(
        { x: p.dentro.x, y: p.dentro.y + p.dentro.h - 0.24, w: p.dentro.w, h: 0.24 },
        'Valores según el sistema (sin ajustes manuales), clasificados con la plantilla actual.',
        { tamano: 9, cursiva: true, color: COLOR_GRIS },
      ),
      ...ref.elementos,
      ...leyenda(
        ref.dentro,
        delMes.map(s => ({ nombre: s.nombre, color: s.color, texto: importeCorto(s.valores[ultimo], moneda) })),
        0.38,
      ),
      ...lectura(
        { x, y: AREA.y + altoLeyenda + SEP, w, h: AREA.h - altoLeyenda - SEP },
        lecturaEvolucion(meses, totales, moneda),
        COLOR_EGRESOS,
      ),
    ],
  }
}

export function topProveedores(c: ContextoModelo): DiapositivaModelo | null {
  const { d, moneda } = c
  const a = d.analisis
  if (a.topProveedores.length === 0) return null
  const total = a.porMedio.banco + a.porMedio.efectivo
  const p = panel({ x: AREA.x, y: AREA.y, w: 7.8, h: AREA.h }, 'Principales destinos de pago')
  const x = AREA.x + 7.8 + SEP
  const w = AREA.x + AREA.w - x
  const medio = panel({ x, y: AREA.y, w, h: 2.3 }, 'Medio de pago')
  return {
    id: 'egresos-proveedores',
    nombre: 'Egresos · Principales proveedores',
    franja: COLOR_EGRESOS,
    elementos: [
      ...marco(COLOR_EGRESOS, CAPITULO, '¿A quién se le pagó más?'),
      ...p.elementos,
      ...filasBarras(
        p.dentro,
        a.topProveedores.map(pr => ({
          nombre: pr.nombre,
          valor: pr.total,
          texto: formatearImporte(pr.total, moneda),
          secundario: parte(pr.total, total),
        })),
        { anchoNombre: 3.1, anchoTexto: 1.9, anchoSecundario: 0.8, color: COLOR_EGRESOS, numerar: true },
      ),
      ...medio.elementos,
      ...barraProporcion({ ...medio.dentro, h: 0.34 }, [
        { valor: a.porMedio.banco, color: COLOR_BANCO },
        { valor: a.porMedio.efectivo, color: COLOR_EFECTIVO },
      ]),
      ...leyenda({ ...medio.dentro, y: medio.dentro.y + 0.5, h: medio.dentro.h - 0.5 }, [
        {
          nombre: 'Banco',
          color: COLOR_BANCO,
          texto: importeCorto(a.porMedio.banco, moneda),
          secundario: parte(a.porMedio.banco, total),
        },
        {
          nombre: 'Efectivo',
          color: COLOR_EFECTIVO,
          texto: importeCorto(a.porMedio.efectivo, moneda),
          secundario: parte(a.porMedio.efectivo, total),
        },
      ]),
      ...lectura(
        { x, y: AREA.y + 2.3 + SEP, w, h: FONDO_AREA - AREA.y - 2.3 - SEP },
        lecturaProveedores(a),
        COLOR_EGRESOS,
      ),
    ],
  }
}
