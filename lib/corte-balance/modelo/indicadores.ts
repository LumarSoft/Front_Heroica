import { lectura, panel, tarjeta } from '@/lib/corte-balance/modelo/componentes'
import type { ContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { filasBarras } from '@/lib/corte-balance/modelo/graficos'
import { lecturaIndicadores } from '@/lib/corte-balance/modelo/lecturas'
import {
  AREA,
  circulo,
  COLOR_EGRESOS,
  COLOR_GRIS,
  COLOR_INGRESOS,
  COLOR_TEXTO,
  FONDO_AREA,
  forma,
  importeCorto,
  marco,
  PISTA,
  porcentaje,
  SEP,
  texto,
  TINTA,
} from '@/lib/corte-balance/modelo/primitivas'
import { formatearImporte } from '@/lib/corte-balance/valores'
import type { DiapositivaModelo, ElementoModelo, IndicadoresCorte } from '@/lib/types'

const COLOR_FIJO = '257DE0'
const COLOR_VARIABLE = 'F2A600'

/** Barra de ventas con la marca del punto de equilibrio: se ve de un vistazo si se llegó. */
function medidor(
  caja: { x: number; y: number; w: number },
  ind: IndicadoresCorte,
  moneda: 'ARS' | 'USD',
): ElementoModelo[] {
  const pe = ind.puntoEquilibrio
  if (pe === null) {
    return [
      texto(
        { ...caja, h: 1.1 },
        'Con estos costos variables no hay punto de equilibrio: cada venta deja margen negativo.',
        {
          tamano: 13,
          color: COLOR_TEXTO,
          vertical: 'top',
        },
      ),
    ]
  }
  const escala = Math.max(ind.ventas, pe) * 1.1
  const llego = ind.ventas >= pe
  const yBarra = caja.y + 0.52
  const xMarca = caja.x + (pe / escala) * caja.w
  const anchoRotulo = 3.2
  return [
    texto(
      {
        x: Math.max(caja.x, Math.min(xMarca - anchoRotulo / 2, caja.x + caja.w - anchoRotulo)),
        y: caja.y,
        w: anchoRotulo,
        h: 0.34,
      },
      `Punto de equilibrio: ${importeCorto(pe, moneda)}`,
      { tamano: 11.5, negrita: true, color: TINTA, alineacion: 'center' },
    ),
    forma({ x: caja.x, y: yBarra, w: caja.w, h: 0.44 }, PISTA, 0.22),
    forma(
      { x: caja.x, y: yBarra, w: Math.max(0.44, (ind.ventas / escala) * caja.w), h: 0.44 },
      llego ? COLOR_INGRESOS : COLOR_EGRESOS,
      0.22,
    ),
    forma({ x: xMarca - 0.025, y: yBarra - 0.14, w: 0.05, h: 0.72 }, TINTA, 0.025),
    texto(
      { x: caja.x, y: yBarra + 0.58, w: caja.w / 2, h: 0.32 },
      `Ventas del período: ${importeCorto(ind.ventas, moneda)}`,
      {
        tamano: 11.5,
        negrita: true,
        color: llego ? COLOR_INGRESOS : COLOR_EGRESOS,
      },
    ),
    texto(
      { x: caja.x + caja.w / 2, y: yBarra + 0.58, w: caja.w / 2, h: 0.32 },
      ind.coberturaPct === null ? '' : `${porcentaje(ind.coberturaPct, 0)} del punto de equilibrio`,
      { tamano: 11.5, color: COLOR_GRIS, alineacion: 'right' },
    ),
  ]
}

export function indicadores(c: ContextoModelo, ind: IndicadoresCorte): DiapositivaModelo {
  const { tema, moneda } = c
  const falta = ind.diferencia !== null && ind.diferencia < 0
  const anchoIzq = 7.8
  const x = AREA.x + anchoIzq + SEP
  const w = AREA.x + AREA.w - x
  const altoMedidor = 2.3
  const pm = panel({ x: AREA.x, y: AREA.y, w: anchoIzq, h: altoMedidor }, '¿Las ventas cubrieron los costos?')
  const yAbajo = AREA.y + altoMedidor + SEP
  const pp = panel({ x: AREA.x, y: yAbajo, w: anchoIzq, h: FONDO_AREA - yAbajo }, 'Peso sobre las ventas')
  const conValor = ind.incidencias.filter(i => i.total > 0).sort((a, b) => b.total - a.total)
  const xRef = pp.dentro.x + pp.dentro.w
  return {
    id: 'balance-indicadores',
    nombre: 'Balance · Indicadores',
    franja: tema.color,
    elementos: [
      ...marco(tema.color, 'Balance Mensual', 'Punto de equilibrio e indicadores'),
      ...pm.elementos,
      ...medidor(pm.dentro, ind, moneda),
      ...tarjeta(
        { x, y: AREA.y, w, h: altoMedidor },
        {
          rotulo: falta ? 'Faltó para el equilibrio' : 'Por encima del equilibrio',
          valor: ind.diferencia === null ? '—' : formatearImporte(Math.abs(ind.diferencia), moneda),
          detalle: `Margen de contribución: ${porcentaje(ind.margenContribucionPct)}`,
          color: falta ? COLOR_EGRESOS : COLOR_INGRESOS,
          glifo: falta ? '−' : '+',
          destacada: true,
        },
      ),
      ...pp.elementos,
      // Referencia de colores, a la derecha del título del panel
      circulo(xRef - 2.95, pp.dentro.y - 0.28, 0.07, COLOR_FIJO),
      texto({ x: xRef - 2.8, y: pp.dentro.y - 0.44, w: 1.2, h: 0.32 }, 'Costo fijo', { tamano: 10, color: COLOR_GRIS }),
      circulo(xRef - 1.45, pp.dentro.y - 0.28, 0.07, COLOR_VARIABLE),
      texto({ x: xRef - 1.3, y: pp.dentro.y - 0.44, w: 1.3, h: 0.32 }, 'Costo variable', {
        tamano: 10,
        color: COLOR_GRIS,
      }),
      ...filasBarras(
        pp.dentro,
        conValor.map(i => ({
          nombre: i.nombre,
          valor: i.total,
          texto: porcentaje(i.pct),
          secundario: importeCorto(i.total, moneda),
          color: i.tipoCosto === 'fijo' ? COLOR_FIJO : COLOR_VARIABLE,
        })),
        { anchoNombre: 3.0, anchoTexto: 0.95, anchoSecundario: 1.15, altoMax: 0.5, color: COLOR_FIJO, conPunto: true },
      ),
      ...lectura(
        { x, y: yAbajo, w, h: FONDO_AREA - yAbajo },
        lecturaIndicadores(ind, moneda),
        tema.color,
        'Cómo leerlo',
      ),
    ],
  }
}
