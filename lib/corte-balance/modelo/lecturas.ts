import { nombreMes } from '@/lib/corte-balance/modelo/componentes'
import { importeCorto, parte, porcentaje } from '@/lib/corte-balance/modelo/primitivas'
import type {
  AnalisisCorteBalance,
  BalanceCalculado,
  DatosExportCorteBalance,
  IndicadoresCorte,
  SeccionCalculada,
} from '@/lib/types'

/**
 * Frases que explican los números en lenguaje llano ("de cada $ 100…"). Salen
 * de reglas fijas sobre los datos del mes: nunca inventan cifras. Lo que va
 * entre ** ** se dibuja en negrita.
 */

type Moneda = 'ARS' | 'USD'

const simbolo = (moneda: Moneda) => (moneda === 'USD' ? 'US$' : '$')
const deCada100 = (valor: number, total: number) => Math.round((valor / total) * 100).toLocaleString('es-AR')
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Total de egresos del mes anterior y variación, según el sistema. */
export function variacionTotal(a: AnalisisCorteBalance): { anterior: number; actual: number; pct: number } | null {
  if (a.comparativo.every(c => c.anterior === null)) return null
  const anterior = a.comparativo.reduce((s, c) => s + (c.anterior ?? 0), 0)
  const actual = a.comparativo.reduce((s, c) => s + c.actual, 0)
  if (anterior <= 0) return null
  return { anterior, actual, pct: ((actual - anterior) / anterior) * 100 }
}

export function enCurso(mes: string): boolean {
  const hoy = new Date()
  return mes === `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`
}

export function clavesDelMes(d: DatosExportCorteBalance): string[] {
  const { balance: b, analisis: a, moneda } = d
  const frases: string[] = []
  const v = variacionTotal(a)
  frases.push(
    `Los egresos del mes sumaron **${importeCorto(b.egresos, moneda)}**` +
      (v
        ? `, un **${porcentaje(Math.abs(v.pct))} ${v.pct > 0 ? 'más' : 'menos'}** que en ${nombreMes(a.mesAnterior)}.`
        : '.'),
  )
  const mayor = [...d.secciones].sort((x, y) => y.total - x.total)[0]
  if (mayor && mayor.total > 0 && b.egresos > 0) {
    frases.push(
      `**${mayor.nombre}** es la sección que más pesa: de cada ${simbolo(moneda)} 100 que salieron, **${simbolo(moneda)} ${deCada100(mayor.total, b.egresos)}** fueron ahí.`,
    )
  }
  if (b.ingresos > 0) {
    frases.push(
      b.resultadoFinal >= 0
        ? `El resultado final fue de **${importeCorto(b.resultadoFinal, moneda)}**: el **${parte(b.resultadoFinal, b.ingresos)}** de los ingresos.`
        : `Los egresos superaron a los ingresos: el resultado final fue de **${importeCorto(b.resultadoFinal, moneda)}**.`,
    )
  } else {
    frases.push('Los ingresos del período todavía no están cargados; por eso no se muestra el resultado.')
  }
  const proveedor = a.topProveedores[0]
  if (proveedor && b.egresos > 0) {
    frases.push(
      `El mayor destino de pagos fue **${proveedor.nombre}**: ${importeCorto(proveedor.total, moneda)} (${parte(proveedor.total, b.egresos)} de los egresos).`,
    )
  }
  if (enCurso(d.mes)) frases.push('El período está en curso: los valores pueden cambiar hasta el cierre del mes.')
  return frases
}

export function fraseSeccion(s: SeccionCalculada): string {
  const conValor = s.lineas.filter(l => l.importe > 0).sort((a, b) => b.importe - a.importe)
  if (conValor.length === 0 || s.total <= 0) return 'Sin movimientos en el período.'
  if (conValor.length === 1) return `Todo el gasto de la sección corresponde a **${conValor[0].nombre}**.`
  return `**${conValor[0].nombre}** es el concepto que más pesa: **${parte(conValor[0].importe, s.total)}** de la sección.`
}

export function lecturaDistribucion(conValor: SeccionCalculada[], sinMovimientos: number, moneda: Moneda): string[] {
  const total = conValor.reduce((a, s) => a + s.total, 0)
  if (total <= 0) return []
  const frases = [
    `De cada ${simbolo(moneda)} 100 que salieron, **${simbolo(moneda)} ${deCada100(conValor[0].total, total)}** fueron a **${conValor[0].nombre}**.`,
  ]
  if (conValor.length > 3) {
    const tres = conValor.slice(0, 3).reduce((a, s) => a + s.total, 0)
    frases.push(`Las tres secciones principales concentran el **${parte(tres, total)}** del gasto.`)
  }
  if (sinMovimientos > 0) {
    frases.push(
      sinMovimientos === 1
        ? 'Una sección no tuvo movimientos este mes.'
        : `${sinMovimientos} secciones no tuvieron movimientos este mes.`,
    )
  }
  return frases
}

export function lecturaComparativo(a: AnalisisCorteBalance, moneda: Moneda): string[] {
  const v = variacionTotal(a)
  if (!v) return []
  const mes = nombreMes(a.mesAnterior)
  const dif = v.actual - v.anterior
  const frases = [
    `En total, los egresos ${dif > 0 ? 'subieron' : 'bajaron'} **${porcentaje(Math.abs(v.pct))}** frente a ${mes}: ${importeCorto(Math.abs(dif), moneda)} ${dif > 0 ? 'más' : 'menos'}.`,
  ]
  const conCambio = a.comparativo.filter(c => c.variacion !== null && c.variacion !== 0)
  const suba = [...conCambio].sort((x, y) => (y.variacion ?? 0) - (x.variacion ?? 0))[0]
  const baja = [...conCambio].sort((x, y) => (x.variacion ?? 0) - (y.variacion ?? 0))[0]
  if (suba && (suba.variacion ?? 0) > 0) {
    frases.push(`La mayor suba fue en **${suba.nombre}**: ${importeCorto(suba.variacion ?? 0, moneda)} más.`)
  }
  if (baja && (baja.variacion ?? 0) < 0) {
    frases.push(
      `La mayor baja fue en **${baja.nombre}**: ${importeCorto(Math.abs(baja.variacion ?? 0), moneda)} menos.`,
    )
  }
  return frases
}

export function lecturaEvolucion(meses: string[], totales: number[], moneda: Moneda): string[] {
  if (totales.length < 2) return []
  const ultimo = totales.length - 1
  const promedio = totales.reduce((a, t) => a + t, 0) / totales.length
  const alto = totales.indexOf(Math.max(...totales))
  const frases: string[] = []
  if (promedio > 0) {
    const dif = ((totales[ultimo] - promedio) / promedio) * 100
    frases.push(
      `${capital(nombreMes(meses[ultimo]))} quedó un **${porcentaje(Math.abs(dif))} ${dif >= 0 ? 'por encima' : 'por debajo'}** del promedio de los últimos ${totales.length} meses (${importeCorto(promedio, moneda)}).`,
    )
  }
  frases.push(
    alto === ultimo
      ? 'Es el mes de mayor gasto del período que se muestra.'
      : `El mes de mayor gasto fue **${nombreMes(meses[alto])}**: ${importeCorto(totales[alto], moneda)}.`,
  )
  return frases
}

export function lecturaProveedores(a: AnalisisCorteBalance): string[] {
  const total = a.porMedio.banco + a.porMedio.efectivo
  const top = a.topProveedores
  if (total <= 0 || top.length === 0) return []
  const frases = [`**${top[0].nombre}** concentra el **${parte(top[0].total, total)}** de los pagos del mes.`]
  if (top.length > 3) {
    const tres = top.slice(0, 3).reduce((s, p) => s + p.total, 0)
    frases.push(`Los tres principales suman el **${parte(tres, total)}**.`)
  }
  frases.push(
    a.porMedio.efectivo <= 0
      ? 'Todos los pagos del mes salieron por banco.'
      : a.porMedio.banco <= 0
        ? 'Todos los pagos del mes se hicieron en efectivo.'
        : `El **${parte(a.porMedio.banco, total)}** se pagó por banco y el **${parte(a.porMedio.efectivo, total)}** en efectivo.`,
  )
  return frases
}

export function lecturaBalance(b: BalanceCalculado, moneda: Moneda): string[] {
  if (b.ingresos <= 0) return []
  const s = simbolo(moneda)
  if (b.resultadoParcial < 0) {
    return [
      `Los egresos superaron a los ingresos en **${importeCorto(Math.abs(b.resultadoParcial), moneda)}**.`,
      'Con resultado negativo no se descuenta operatividad.',
    ]
  }
  return [
    `De cada ${s} 100 que ingresaron, **${s} ${deCada100(b.egresos, b.ingresos)}** se fueron en egresos y **${s} ${deCada100(b.resultadoParcial, b.ingresos)}** quedaron como resultado parcial.`,
  ]
}

export function lecturaIndicadores(ind: IndicadoresCorte, moneda: Moneda): string[] {
  const s = simbolo(moneda)
  const frases = [
    `De cada ${s} 100 vendidos, **${s} ${Math.round(ind.margenContribucionPct).toLocaleString('es-AR')}** quedan para cubrir los costos fijos y dejar ganancia.`,
  ]
  if (ind.puntoEquilibrio !== null && ind.diferencia !== null) {
    frases.push(
      `Para no perder ni ganar hace falta vender **${importeCorto(ind.puntoEquilibrio, moneda)}** (punto de equilibrio).`,
      ind.diferencia >= 0
        ? `Las ventas lo superaron por **${importeCorto(ind.diferencia, moneda)}**.`
        : `A las ventas les faltaron **${importeCorto(Math.abs(ind.diferencia), moneda)}** para alcanzarlo.`,
    )
  }
  return frases
}
