import { aviso, insignia, panel, tarjeta, tamanoValorTarjeta, vinetas } from '@/lib/corte-balance/modelo/componentes'
import type { ContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { barraProporcion, filasBarras, leyenda } from '@/lib/corte-balance/modelo/graficos'
import { lecturaBalance } from '@/lib/corte-balance/modelo/lecturas'
import {
  AREA,
  COLOR_EGRESOS,
  COLOR_GRIS,
  COLOR_INGRESOS,
  COLOR_OTROS,
  COLOR_TEXTO,
  FONDO_AREA,
  forma,
  importeCorto,
  LINEA,
  marco,
  NEGATIVO,
  parte,
  porcentaje,
  SEP,
  texto,
  TINTA,
  tono,
} from '@/lib/corte-balance/modelo/primitivas'
import { formatearImporte } from '@/lib/corte-balance/valores'
import type { DiapositivaModelo, ElementoModelo } from '@/lib/types'

const CAPITULO = 'Balance Mensual'
const COLOR_OPERADOR = '475569'

/** Sin ingresos cargados no hay resultado que mostrar: se dice, y se muestran los egresos. */
function resultadoPendiente(c: ContextoModelo): ElementoModelo[] {
  const { d, moneda } = c
  const p = panel({ x: AREA.x, y: AREA.y + 1.62 + SEP, w: AREA.w, h: AREA.h - 1.62 - SEP }, 'Egresos por sección')
  return [
    ...tarjeta(
      { x: AREA.x, y: AREA.y, w: 3.8, h: 1.62 },
      {
        rotulo: 'Egresos',
        valor: formatearImporte(d.balance.egresos, moneda),
        detalle: 'Total del período',
        color: COLOR_EGRESOS,
        glifo: '−',
      },
    ),
    ...aviso(
      { x: AREA.x + 3.8 + SEP, y: AREA.y, w: AREA.w - 3.8 - SEP, h: 1.62 },
      'Ingresos del período sin cargar',
      'El resultado parcial y el resultado final se calculan cuando se cargan las ventas del mes.',
    ),
    ...p.elementos,
    ...filasBarras(
      p.dentro,
      d.secciones
        .filter(s => s.total > 0)
        .sort((a, b) => b.total - a.total)
        .map(s => ({
          nombre: s.nombre,
          valor: s.total,
          texto: formatearImporte(s.total, moneda),
          secundario: parte(s.total, d.balance.egresos),
          color: c.colorSeccion(s.id),
        })),
      { anchoNombre: 3.4, anchoTexto: 2.1, anchoSecundario: 0.9, color: COLOR_EGRESOS, conPunto: true },
    ),
  ]
}

/** El resultado como una cuenta: ingresos − egresos = parcial − operatividad = final. */
export function balanceMensual(c: ContextoModelo): DiapositivaModelo {
  const { d, tema, moneda } = c
  const b = d.balance
  const base = { id: 'balance', nombre: 'Balance mensual', franja: tema.color }
  const encabezado = marco(tema.color, CAPITULO, 'Resultado del período')
  if (b.ingresos <= 0) return { ...base, elementos: [...encabezado, ...resultadoPendiente(c)] }

  const m = (n: number) => formatearImporte(n, moneda)
  const alto = 1.62
  const hueco = 0.42
  const xDerecha = AREA.x + 8.2
  const wDerecha = AREA.w - 8.2
  const wBloque = (8.2 - 0.6 - hueco) / 2
  const xEgresos = AREA.x + wBloque + hueco
  const filaY = (i: number) => AREA.y + i * (alto + (AREA.h - alto * 3) / 2)
  const tamanoValor = Math.min(
    ...[b.ingresos, b.egresos].map(n => tamanoValorTarjeta(m(n), { w: wBloque, h: alto })),
    ...[b.resultadoParcial, b.operatividad, b.resultadoFinal].map(n =>
      tamanoValorTarjeta(m(n), { w: wDerecha, h: alto }),
    ),
  )
  const operador = (cx: number, cy: number, glifo: string) => insignia(cx, cy, 0.19, COLOR_OPERADOR, glifo)
  const yPanel = AREA.y + alto + SEP
  const p = panel(
    { x: AREA.x, y: yPanel, w: 8.2 - 0.6, h: FONDO_AREA - yPanel },
    `De cada ${moneda === 'USD' ? 'US$' : '$'} 100 que ingresaron`,
  )
  const positivo = b.resultadoParcial >= 0
  const partes = [
    { nombre: 'Egresos', valor: b.egresos, color: COLOR_EGRESOS },
    { nombre: `Operatividad (${porcentaje(b.operatividadPct)})`, valor: b.operatividad, color: COLOR_OTROS },
    { nombre: 'Resultado final', valor: Math.max(0, b.resultadoFinal), color: COLOR_INGRESOS },
  ].filter(x => x.valor > 0)
  const yFrases = positivo ? p.dentro.y + 0.52 + partes.length * 0.34 + 0.2 : p.dentro.y

  return {
    ...base,
    elementos: [
      ...encabezado,
      ...tarjeta(
        { x: AREA.x, y: AREA.y, w: wBloque, h: alto },
        {
          rotulo: 'Ingresos',
          valor: m(b.ingresos),
          detalle: 'Ventas del período',
          color: COLOR_INGRESOS,
          glifo: '+',
          tamanoValor,
        },
      ),
      ...operador(AREA.x + wBloque + hueco / 2, AREA.y + alto / 2, '−'),
      ...tarjeta(
        { x: xEgresos, y: AREA.y, w: wBloque, h: alto },
        {
          rotulo: 'Egresos',
          valor: m(b.egresos),
          detalle: `${parte(b.egresos, b.ingresos)} de los ingresos`,
          color: COLOR_EGRESOS,
          glifo: '−',
          tamanoValor,
        },
      ),
      ...operador(xDerecha - 0.3, AREA.y + alto / 2, '='),
      // Columna derecha: se lee de arriba hacia abajo, como una cuenta
      ...tarjeta(
        { x: xDerecha, y: filaY(0), w: wDerecha, h: alto },
        {
          rotulo: 'Resultado parcial',
          valor: m(b.resultadoParcial),
          detalle: 'Ingresos menos egresos',
          color: tema.color,
          glifo: '=',
          tamanoValor,
          colorValor: positivo ? undefined : NEGATIVO,
        },
      ),
      ...operador(xDerecha + wDerecha / 2, (filaY(0) + alto + filaY(1)) / 2, '−'),
      ...tarjeta(
        { x: xDerecha, y: filaY(1), w: wDerecha, h: alto },
        {
          rotulo: 'Operatividad',
          valor: m(b.operatividad),
          detalle: positivo
            ? `${porcentaje(b.operatividadPct)} del resultado parcial`
            : 'No se descuenta si el resultado es negativo',
          color: COLOR_OTROS,
          glifo: '−',
          tamanoValor,
        },
      ),
      ...operador(xDerecha + wDerecha / 2, (filaY(1) + alto + filaY(2)) / 2, '='),
      ...tarjeta(
        { x: xDerecha, y: filaY(2), w: wDerecha, h: alto },
        {
          rotulo: 'Resultado final',
          valor: m(b.resultadoFinal),
          detalle: `${parte(b.resultadoFinal, b.ingresos)} de los ingresos`,
          color: positivo ? tema.color : NEGATIVO,
          glifo: '=',
          destacada: true,
          tamanoValor,
        },
      ),
      ...p.elementos,
      ...(positivo
        ? [
            ...barraProporcion({ ...p.dentro, h: 0.38 }, partes),
            ...leyenda(
              { x: p.dentro.x, y: p.dentro.y + 0.52, w: p.dentro.w, h: partes.length * 0.34 },
              partes.map(x => ({
                nombre: x.nombre,
                color: x.color,
                texto: importeCorto(x.valor, moneda),
                secundario: parte(x.valor, b.ingresos),
              })),
              0.34,
            ),
          ]
        : []),
      ...vinetas(
        { x: p.dentro.x, y: yFrases, w: p.dentro.w, h: p.dentro.y + p.dentro.h - yFrases },
        lecturaBalance(b, moneda),
        tema.color,
        12.5,
      ),
    ],
  }
}

/** Cascada: de los ingresos, restando cada sección, al resultado final. */
export function cascada(c: ContextoModelo): DiapositivaModelo | null {
  const { d, tema, moneda } = c
  const b = d.balance
  if (b.ingresos <= 0) return null
  type Paso = { nombre: string; desde: number; hasta: number; color: string }
  const pasos: Paso[] = [{ nombre: 'Ingresos', desde: 0, hasta: b.ingresos, color: COLOR_INGRESOS }]
  let acumulado = b.ingresos
  for (const s of d.secciones.filter(x => x.total !== 0)) {
    pasos.push({ nombre: s.nombre, desde: acumulado, hasta: acumulado - s.total, color: COLOR_EGRESOS })
    acumulado -= s.total
  }
  pasos.push({ nombre: 'Resultado parcial', desde: 0, hasta: b.resultadoParcial, color: tono(tema.color, 0.45) })
  if (b.operatividad) {
    pasos.push({ nombre: 'Operatividad', desde: b.resultadoParcial, hasta: b.resultadoFinal, color: COLOR_OTROS })
  }
  pasos.push({ nombre: 'Resultado final', desde: 0, hasta: b.resultadoFinal, color: tema.color })

  const p = panel({ ...AREA })
  const valores = pasos.flatMap(x => [x.desde, x.hasta])
  const max = Math.max(...valores)
  const min = Math.min(0, ...valores)
  const top = p.dentro.y + 0.95
  const alto = p.dentro.h - 0.95 - 0.85
  const y = (v: number) => top + ((max - v) / (max - min || 1)) * alto
  const ancho = p.dentro.w / pasos.length
  // La palabra más larga del nombre tiene que entrar en el ancho de la columna
  const tamanoNombre = (nombre: string) => {
    const larga = Math.max(...nombre.split(' ').map(w => w.length))
    return Math.max(7, Math.min(ancho >= 1 ? 10.5 : 9.5, Math.floor((((ancho - 0.08) * 72) / (larga * 0.52)) * 2) / 2))
  }
  const elementos: ElementoModelo[] = [
    ...marco(tema.color, CAPITULO, 'Del ingreso al resultado, paso a paso'),
    ...p.elementos,
    texto(
      { ...p.dentro, h: 0.5 },
      [
        { texto: 'Cómo leerlo: ', negrita: true, color: TINTA },
        {
          texto:
            'se parte de los ingresos (verde); cada barra roja es lo que se lleva una sección; lo que queda al final es el resultado.',
        },
      ],
      { tamano: 12, color: COLOR_TEXTO },
    ),
    forma({ x: p.dentro.x, y: y(0), w: p.dentro.w, h: 0.012 }, LINEA),
  ]
  pasos.forEach((paso, i) => {
    const x = p.dentro.x + i * ancho
    const y1 = y(Math.max(paso.desde, paso.hasta))
    const h = Math.max(0.03, Math.abs(y(paso.desde) - y(paso.hasta)))
    const esTotal = paso.desde === 0
    elementos.push(
      forma({ x: x + ancho * 0.14, y: y1, w: ancho * 0.72, h }, paso.color, Math.min(0.06, h / 2)),
      texto(
        { x, y: y1 - 0.34, w: ancho, h: 0.3 },
        importeCorto(esTotal ? paso.hasta : paso.hasta - paso.desde, moneda),
        {
          tamano: ancho >= 1 ? 11.5 : 10,
          negrita: true,
          color: TINTA,
          alineacion: 'center',
        },
      ),
      texto({ x: x + 0.04, y: top + alto + 0.14, w: ancho - 0.08, h: 0.7 }, paso.nombre, {
        tamano: tamanoNombre(paso.nombre),
        negrita: esTotal,
        color: esTotal ? TINTA : COLOR_GRIS,
        alineacion: 'center',
        vertical: 'top',
      }),
    )
  })
  return { id: 'balance-cascada', nombre: 'Balance · Cascada', franja: tema.color, elementos }
}
