import { filaDeTarjetas, fraseVariacion, lectura, panel } from '@/lib/corte-balance/modelo/componentes'
import type { ContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { barraProporcion, leyenda } from '@/lib/corte-balance/modelo/graficos'
import { clavesDelMes, variacionTotal } from '@/lib/corte-balance/modelo/lecturas'
import {
  AREA,
  COLOR_EGRESOS,
  COLOR_INGRESOS,
  COLOR_OTROS,
  FONDO_AREA,
  importeCorto,
  marco,
  parte,
  SEP,
} from '@/lib/corte-balance/modelo/primitivas'
import { formatearImporte } from '@/lib/corte-balance/valores'
import type { DiapositivaModelo } from '@/lib/types'

const MAX_EN_LEYENDA = 5

/** "El mes en una página": los cuatro números que importan, las claves y en qué se fue el gasto. */
export function resumenEjecutivo(c: ContextoModelo): DiapositivaModelo {
  const { d, tema, moneda } = c
  const b = d.balance
  const m = (n: number) => formatearImporte(n, moneda)
  const v = variacionTotal(d.analisis)
  const conValor = d.secciones.filter(s => s.total > 0).sort((x, y) => y.total - x.total)
  const mayor = conValor[0]
  const hayIngresos = b.ingresos > 0

  const visibles = conValor.slice(0, MAX_EN_LEYENDA)
  const resto = conValor.slice(MAX_EN_LEYENDA).reduce((a, s) => a + s.total, 0)
  const partes = [
    ...visibles.map(s => ({ nombre: s.nombre, valor: s.total, color: c.colorSeccion(s.id) })),
    ...(resto > 0 ? [{ nombre: 'Otras secciones', valor: resto, color: COLOR_OTROS }] : []),
  ]
  const yAbajo = AREA.y + 1.62 + SEP
  const anchoClaves = 7.4
  const gasto = panel(
    { x: AREA.x + anchoClaves + SEP, y: yAbajo, w: AREA.w - anchoClaves - SEP, h: FONDO_AREA - yAbajo },
    '¿En qué se fue el gasto?',
  )

  return {
    id: 'resumen',
    nombre: 'Resumen ejecutivo',
    franja: tema.color,
    elementos: [
      ...marco(tema.color, 'Resumen ejecutivo', 'El mes en una página'),
      ...filaDeTarjetas({ x: AREA.x, y: AREA.y, w: AREA.w, h: 1.62 }, [
        {
          rotulo: 'Ingresos',
          valor: hayIngresos ? m(b.ingresos) : 'Sin cargar',
          detalle: hayIngresos ? 'Ventas del período' : 'Pendiente de carga',
          color: COLOR_INGRESOS,
          glifo: '+',
        },
        {
          rotulo: 'Egresos',
          valor: m(b.egresos),
          detalle: v ? fraseVariacion(v.pct, d.analisis.mesAnterior) : 'Total del período',
          color: COLOR_EGRESOS,
          glifo: '−',
        },
        {
          rotulo: 'Resultado final',
          valor: hayIngresos ? m(b.resultadoFinal) : '—',
          detalle: hayIngresos
            ? `${parte(b.resultadoFinal, b.ingresos)} de los ingresos`
            : 'Se calcula con los ingresos',
          color: tema.color,
          glifo: '=',
          destacada: hayIngresos,
        },
        {
          rotulo: 'Donde más se gastó',
          valor: mayor ? mayor.nombre : '—',
          detalle: mayor ? `${parte(mayor.total, b.egresos)} de los egresos` : 'Sin egresos en el período',
          color: mayor ? c.colorSeccion(mayor.id) : COLOR_OTROS,
          glifo: '%',
        },
      ]),
      ...lectura(
        { x: AREA.x, y: yAbajo, w: anchoClaves, h: FONDO_AREA - yAbajo },
        clavesDelMes(d),
        tema.color,
        'Claves del mes',
        15,
      ),
      ...gasto.elementos,
      ...barraProporcion({ ...gasto.dentro, h: 0.36 }, partes),
      ...leyenda(
        { ...gasto.dentro, y: gasto.dentro.y + 0.56, h: gasto.dentro.h - 0.56 },
        partes.map(p => ({
          nombre: p.nombre,
          color: p.color,
          texto: importeCorto(p.valor, moneda),
          secundario: parte(p.valor, b.egresos),
        })),
        0.46,
      ),
    ],
  }
}
