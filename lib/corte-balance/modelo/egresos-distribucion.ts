import { lectura, panel, tarjeta } from '@/lib/corte-balance/modelo/componentes'
import type { ContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { sinMovimientos } from '@/lib/corte-balance/modelo/egresos'
import { barraProporcion, filasBarras } from '@/lib/corte-balance/modelo/graficos'
import { lecturaDistribucion } from '@/lib/corte-balance/modelo/lecturas'
import { AREA, COLOR_EGRESOS, COLOR_GRIS, marco, parte, SEP, texto } from '@/lib/corte-balance/modelo/primitivas'
import { formatearImporte } from '@/lib/corte-balance/valores'
import type { DiapositivaModelo } from '@/lib/types'

/** En qué se fue el gasto: todas las secciones de mayor a menor, con su parte del total. */
export function distribucionEgresos(c: ContextoModelo): DiapositivaModelo | null {
  const { d, moneda } = c
  const conValor = d.secciones.filter(s => s.total > 0).sort((a, b) => b.total - a.total)
  if (conValor.length === 0) return null
  const enCero = d.secciones.filter(s => s.total <= 0).map(s => s.nombre)
  const total = conValor.reduce((a, s) => a + s.total, 0)
  const p = panel({ x: AREA.x, y: AREA.y, w: 8.0, h: AREA.h }, 'Egresos por sección, de mayor a menor')
  const x = AREA.x + 8.0 + SEP
  const w = AREA.x + AREA.w - x
  const yFilas = p.dentro.y + 0.72
  const yNota = p.dentro.y + p.dentro.h - 0.5
  return {
    id: 'egresos-torta',
    nombre: 'Egresos · Distribución',
    franja: COLOR_EGRESOS,
    elementos: [
      ...marco(COLOR_EGRESOS, 'Anexo Egresos', '¿En qué se fue el gasto?'),
      ...p.elementos,
      ...barraProporcion(
        { ...p.dentro, h: 0.44 },
        conValor.map(s => ({ valor: s.total, color: c.colorSeccion(s.id) })),
      ),
      ...filasBarras(
        {
          x: p.dentro.x,
          y: yFilas,
          w: p.dentro.w,
          h: (enCero.length ? yNota - 0.1 : p.dentro.y + p.dentro.h) - yFilas,
        },
        conValor.map(s => ({
          nombre: s.nombre,
          valor: s.total,
          texto: formatearImporte(s.total, moneda),
          secundario: parte(s.total, total),
          color: c.colorSeccion(s.id),
        })),
        { anchoNombre: 3.0, anchoTexto: 1.9, anchoSecundario: 0.8, color: COLOR_EGRESOS, conPunto: true },
      ),
      ...(enCero.length
        ? [
            texto({ x: p.dentro.x, y: yNota, w: p.dentro.w, h: 0.5 }, sinMovimientos(enCero), {
              tamano: 10,
              color: COLOR_GRIS,
              vertical: 'bottom',
            }),
          ]
        : []),
      ...tarjeta(
        { x, y: AREA.y, w, h: 1.62 },
        {
          rotulo: 'Egresos del mes',
          valor: formatearImporte(total, moneda),
          detalle: `${conValor.length} ${conValor.length === 1 ? 'sección' : 'secciones'} con movimientos`,
          color: COLOR_EGRESOS,
          glifo: '−',
          destacada: true,
        },
      ),
      ...lectura(
        { x, y: AREA.y + 1.62 + SEP, w, h: AREA.h - 1.62 - SEP },
        lecturaDistribucion(conValor, enCero.length, moneda),
        COLOR_EGRESOS,
      ),
    ],
  }
}
