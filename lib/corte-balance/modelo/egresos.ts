import { chipVariacion, conNegritas, mesCorto, panel } from '@/lib/corte-balance/modelo/componentes'
import type { ContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { columnas, filasBarras, leyenda } from '@/lib/corte-balance/modelo/graficos'
import { fraseSeccion } from '@/lib/corte-balance/modelo/lecturas'
import {
  ajustar,
  AREA,
  COLOR_EGRESOS,
  COLOR_GRIS,
  COLOR_TEXTO,
  FONDO,
  FONDO_AREA,
  forma,
  importeCorto,
  marco,
  parte,
  rotulo,
  SEP,
  texto,
  TINTA,
  tono,
} from '@/lib/corte-balance/modelo/primitivas'
import { formatearImporte } from '@/lib/corte-balance/valores'
import type { CajaModelo, DiapositivaModelo, ElementoModelo, SeccionCalculada } from '@/lib/types'

const CAPITULO = 'Anexo Egresos'
/** Hasta esta cantidad de conceptos con importe, el detalle de la sección entra debajo de la lista. */
const MAX_CONCEPTOS_CON_DETALLE = 6
/** Con tan pocos conceptos, el gráfico de los últimos meses pasa a ser lo principal. */
const MAX_CONCEPTOS_CON_TENDENCIA = 3

/** "Sin movimientos: A, B, C y 4 más": los nombres que entran en dos renglones. */
export function sinMovimientos(nombres: string[], limite = 150): string {
  const visibles: string[] = []
  for (const n of nombres) {
    if (visibles.join(', ').length + n.length > limite) break
    visibles.push(n)
  }
  const resto = nombres.length - visibles.length
  return `Sin movimientos: ${visibles.join(', ')}${resto > 0 ? ` y ${resto} más` : ''}.`
}

const textoDetalle = (caja: CajaModelo, detalle: string) =>
  texto(caja, detalle, {
    tamano: detalle.length > 320 ? 9.5 : detalle.length > 170 ? 10.5 : 11.5,
    color: COLOR_TEXTO,
    vertical: 'top',
  })

/** Tarjeta con el total de la sección y la variación contra el mes anterior. Devuelve también dónde sigue el espacio libre. */
function totalDeSeccion(c: ContextoModelo, s: SeccionCalculada, color: string): [ElementoModelo[], number] {
  const { d, moneda } = c
  const x = AREA.x + 7.4 + SEP
  const w = AREA.x + AREA.w - x
  const total = formatearImporte(s.total, moneda)
  const comparativo = d.analisis.comparativo.find(f => f.id === s.id)
  const chip = chipVariacion(
    { x, y: AREA.y + 1.7 + 0.15, w, h: 0.48 },
    comparativo?.variacionPct,
    d.borrador.opciones.umbralVariacionPct,
    d.analisis.mesAnterior,
  )
  return [
    [
      forma({ x, y: AREA.y, w, h: 1.7 }, tono(color, 0.86), 0.14),
      forma({ x: x + 0.26, y: AREA.y + 0.24, w: 0.5, h: 0.08 }, color, 0.04),
      rotulo({ x: x + 0.26, y: AREA.y + 0.4, w: w - 0.52, h: 0.28 }, `Total ${s.nombre}`, tono(color, -0.5), 9.5),
      texto({ x: x + 0.26, y: AREA.y + 0.68, w: w - 0.52, h: 0.6 }, total, {
        tamano: ajustar(total, w - 0.52, 30, 14),
        negrita: true,
        color: TINTA,
      }),
      texto(
        { x: x + 0.26, y: AREA.y + 1.26, w: w - 0.52, h: 0.3 },
        `${parte(s.total, d.balance.egresos)} de los egresos del mes`,
        { tamano: 12, color: COLOR_TEXTO },
      ),
      ...chip,
    ],
    AREA.y + 1.7 + (chip.length ? 0.15 + 0.48 + 0.17 : SEP),
  ]
}

/** Columna derecha de una sección: total, variación y cómo viene en los últimos meses (o qué incluye). */
function columnaResumen(c: ContextoModelo, s: SeccionCalculada, color: string, conDetalle: boolean): ElementoModelo[] {
  const { d, moneda } = c
  const x = AREA.x + 7.4 + SEP
  const w = AREA.x + AREA.w - x
  const [elementos, y] = totalDeSeccion(c, s, color)
  const detalle = s.detalle.trim()
  if (conDetalle && detalle) {
    const p = panel({ x, y, w, h: FONDO_AREA - y }, '¿Qué incluye?')
    return [...elementos, ...p.elementos, textoDetalle(p.dentro, detalle)]
  }
  const serie = d.analisis.evolucion.series.find(x => x.id === s.id)
  if (serie && serie.valores.filter(v => v > 0).length >= 2) {
    const p = panel({ x, y, w, h: FONDO_AREA - y }, 'Cómo viene en los últimos meses')
    elementos.push(
      ...p.elementos,
      ...columnas(p.dentro, d.analisis.evolucion.meses.map(mesCorto), [{ color, valores: serie.valores }], {
        moneda,
        resaltar: serie.valores.length - 1,
      }),
    )
  }
  return elementos
}

/** Sección con varios conceptos: la lista de mayor a menor a la izquierda y el resumen a la derecha. */
function seccionConLista(c: ContextoModelo, s: SeccionCalculada): ElementoModelo[] {
  const color = c.colorSeccion(s.id)
  const conValor = s.lineas.filter(l => l.importe !== 0).sort((a, b) => b.importe - a.importe)
  const enCero = s.lineas.filter(l => l.importe === 0).map(l => l.nombre)
  const p = panel({ x: AREA.x, y: AREA.y, w: 7.4, h: AREA.h }, 'Conceptos de la sección')
  const detalle = s.detalle.trim()
  // El "qué incluye" va debajo de los conceptos si son pocos; si no, a la derecha en lugar de la tendencia
  const detalleAbajo = Boolean(detalle) && conValor.length <= MAX_CONCEPTOS_CON_DETALLE
  const yTotal = p.dentro.y + p.dentro.h - 0.56
  const yFilas = p.dentro.y + 0.56
  const yNota = yTotal - 0.72
  const altoDetalle = detalleAbajo ? 1.25 : 0
  const yDetalle = (enCero.length ? yNota - 0.04 : yTotal - 0.16) - altoDetalle
  const finFilas = detalleAbajo ? yDetalle - 0.12 : enCero.length ? yNota - 0.08 : yTotal - 0.14
  const total = formatearImporte(s.total, c.moneda)

  return [
    ...p.elementos,
    texto({ ...p.dentro, h: 0.44 }, conNegritas(fraseSeccion(s)), { tamano: 12.5, color: COLOR_TEXTO }),
    ...filasBarras(
      { x: p.dentro.x, y: yFilas, w: p.dentro.w, h: finFilas - yFilas },
      conValor.map(l => ({
        nombre: l.nombre,
        valor: l.importe,
        texto: formatearImporte(l.importe, c.moneda),
        secundario: parte(l.importe, s.total),
      })),
      { anchoNombre: 2.3, anchoTexto: 1.75, anchoSecundario: 0.75, color },
    ),
    ...(detalleAbajo
      ? [
          forma({ x: p.dentro.x, y: yDetalle, w: p.dentro.w, h: altoDetalle }, FONDO, 0.1),
          rotulo(
            { x: p.dentro.x + 0.2, y: yDetalle + 0.12, w: p.dentro.w - 0.4, h: 0.26 },
            '¿Qué incluye?',
            COLOR_GRIS,
            9,
          ),
          textoDetalle(
            { x: p.dentro.x + 0.2, y: yDetalle + 0.42, w: p.dentro.w - 0.4, h: altoDetalle - 0.52 },
            detalle,
          ),
        ]
      : []),
    ...(enCero.length
      ? [
          texto({ x: p.dentro.x, y: yNota, w: p.dentro.w, h: 0.62 }, sinMovimientos(enCero), {
            tamano: 10,
            color: COLOR_GRIS,
            vertical: 'bottom',
          }),
        ]
      : []),
    forma({ x: p.dentro.x, y: yTotal, w: p.dentro.w, h: 0.56 }, tono(color, 0.86), 0.1),
    texto({ x: p.dentro.x + 0.2, y: yTotal, w: p.dentro.w - 2.6, h: 0.56 }, `Total ${s.nombre}`, {
      tamano: ajustar(`Total ${s.nombre}`, p.dentro.w - 2.6, 13, 9),
      negrita: true,
      color: TINTA,
    }),
    texto({ x: p.dentro.x + p.dentro.w - 2.6, y: yTotal, w: 2.4, h: 0.56 }, total, {
      tamano: ajustar(total, 2.4, 15, 10),
      negrita: true,
      color: TINTA,
      alineacion: 'right',
    }),
    ...columnaResumen(c, s, color, !detalleAbajo),
  ]
}

/**
 * Sección con pocos conceptos: una lista sola dejaría media diapositiva vacía,
 * así que el protagonista es el gráfico de los últimos meses y los conceptos
 * van al costado.
 */
function seccionConTendencia(c: ContextoModelo, s: SeccionCalculada, valores: number[]): ElementoModelo[] {
  const { d, moneda } = c
  const color = c.colorSeccion(s.id)
  const conValor = s.lineas.filter(l => l.importe !== 0).sort((a, b) => b.importe - a.importe)
  const enCero = s.lineas.filter(l => l.importe === 0).map(l => l.nombre)
  const p = panel({ x: AREA.x, y: AREA.y, w: 7.4, h: AREA.h }, 'Cómo viene en los últimos meses')
  const x = AREA.x + 7.4 + SEP
  const w = AREA.x + AREA.w - x
  const [tarjetaTotal, yLibre] = totalDeSeccion(c, s, color)
  const lista = panel({ x, y: yLibre, w, h: FONDO_AREA - yLibre }, 'Conceptos de la sección')
  const altoFilas = Math.min(conValor.length * 0.46, lista.dentro.h)
  const detalle = s.detalle.trim()
  const nota = detalle || (enCero.length ? sinMovimientos(enCero, 110) : '')
  const yNota = lista.dentro.y + altoFilas + 0.14
  return [
    ...p.elementos,
    texto({ ...p.dentro, h: 0.44 }, conNegritas(fraseSeccion(s)), { tamano: 13, color: COLOR_TEXTO }),
    ...columnas(
      { x: p.dentro.x, y: p.dentro.y + 0.6, w: p.dentro.w, h: p.dentro.h - 0.6 },
      d.analisis.evolucion.meses.map(mesCorto),
      [{ color, valores }],
      { moneda, resaltar: valores.length - 1 },
    ),
    ...tarjetaTotal,
    ...lista.elementos,
    ...leyenda(
      { ...lista.dentro, h: altoFilas },
      conValor.map(l => ({
        nombre: l.nombre,
        color,
        texto: importeCorto(l.importe, moneda),
        secundario: parte(l.importe, s.total),
      })),
      0.46,
    ),
    ...(nota && lista.dentro.y + lista.dentro.h - yNota > 0.3
      ? [
          texto({ x: lista.dentro.x, y: yNota, w: lista.dentro.w, h: lista.dentro.y + lista.dentro.h - yNota }, nota, {
            tamano: nota.length > 220 ? 9 : 10,
            color: COLOR_GRIS,
            vertical: 'top',
          }),
        ]
      : []),
  ]
}

/** Una sección de egresos: sus conceptos de mayor a menor, el total y el contexto para leerlo. */
export function seccionEgresos(c: ContextoModelo, s: SeccionCalculada): DiapositivaModelo {
  const serie = c.d.analisis.evolucion.series.find(x => x.id === s.id)
  const conValor = s.lineas.filter(l => l.importe !== 0)
  const pocos = conValor.length <= MAX_CONCEPTOS_CON_TENDENCIA && serie && serie.valores.filter(v => v > 0).length >= 2
  return {
    id: `egresos-${s.id}`,
    nombre: `Egresos · ${s.nombre}`,
    franja: COLOR_EGRESOS,
    elementos: [
      ...marco(COLOR_EGRESOS, CAPITULO, s.nombre),
      ...(pocos ? seccionConTendencia(c, s, serie.valores) : seccionConLista(c, s)),
    ],
  }
}
