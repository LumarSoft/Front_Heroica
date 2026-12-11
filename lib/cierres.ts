import { formatMonto } from '@/lib/formatters'
import type { CamposManualesArqueo, CamposManualesGuardados, DiaCierres, LecturaArqueo } from '@/lib/types'

export const MANUAL_VACIO: CamposManualesArqueo = {
  gastos: '',
  gastos_detalle: '',
  comandado: '',
  posnet_tarjeta: '',
  posnet_qr: '',
  posnet_mercado_pago: '',
  efectivo_contado: '',
  observaciones: '',
}

/** Lo guardado (números o null) como texto para los inputs */
export function manualATexto(m: CamposManualesGuardados): CamposManualesArqueo {
  const texto = (v: number | string | null) => (v === null ? '' : String(v))
  return {
    gastos: texto(m.gastos),
    gastos_detalle: texto(m.gastos_detalle),
    comandado: texto(m.comandado),
    posnet_tarjeta: texto(m.posnet_tarjeta),
    posnet_qr: texto(m.posnet_qr),
    posnet_mercado_pago: texto(m.posnet_mercado_pago),
    efectivo_contado: texto(m.efectivo_contado),
    observaciones: texto(m.observaciones),
  }
}

/**
 * Cuánta plata debería haber en el sobre: efectivo vendido − gastos + fianza − nueva fianza (el
 * "Saldo debe" de la planilla de Heroica). Sin gastos cargados incluye lo que se gastó.
 */
export function deberiaHaber(lectura: LecturaArqueo, manual: CamposManualesArqueo): number {
  const ce = lectura.control_efectivo
  const gastos = Number(manual.gastos) || 0
  return Math.round((ce.ventas - gastos + ce.fianza - ce.nueva_fianza) * 100) / 100
}

/** Efectivo contado − lo que debería haber, o null si todavía no lo contaron */
export function diferenciaContado(lectura: LecturaArqueo, manual: CamposManualesArqueo): number | null {
  if (manual.efectivo_contado === '') return null
  return Math.round(((Number(manual.efectivo_contado) || 0) - deberiaHaber(lectura, manual)) * 100) / 100
}

/**
 * El comandado se carga una vez por día (en cualquiera de los Z) y se compara contra el efectivo de
 * todos los Z del día de la sucursal. Suma este Z (lo que está en pantalla) a lo ya guardado de ese día.
 * null si nadie cargó comandado ese día.
 */
export function comandadoDelDia(lectura: LecturaArqueo, manual: CamposManualesArqueo, guardado: DiaCierres | null) {
  const propio = manual.comandado === '' ? null : Number(manual.comandado) || 0
  const otros = guardado?.comandado ?? null
  if (propio === null && otros === null) return null
  const comandado = (propio ?? 0) + (otros ?? 0)
  const efectivo = lectura.control_efectivo.ventas + (guardado?.efectivo ?? 0)
  return {
    comandado,
    efectivo,
    cierres: 1 + (guardado?.cierres ?? 0),
    diferencia: Math.round((comandado - efectivo) * 100) / 100,
  }
}

/** Diferencia con signo: "+$ 1.095,00" o "-$ 300,00" */
export const formatDiferencia = (n: number) => `${n > 0 ? '+' : ''}${formatMonto(n)}`

/** Importe calculado de un medio del resumen por moneda (los nombres ya vienen normalizados) */
export function valorMedio(lectura: LecturaArqueo, medio: string): number {
  return lectura.resumen_moneda.filter(m => m.medio === medio).reduce((s, m) => s + m.calculado, 0)
}

/** Total de ventas sin PedidosYa: Heroica lo deja afuera del total de la planilla */
export function totalSinPedidosYa(lectura: LecturaArqueo): number {
  return Math.round((lectura.resumen_ventas.total - valorMedio(lectura, 'PedidosYa')) * 100) / 100
}

/** Medios que no son efectivo y no cuadran: diferencias reales de caja, no errores de lectura */
export function alertasDeCaja(lectura: LecturaArqueo) {
  return lectura.resumen_moneda.filter(m => m.medio !== 'Efectivo' && Math.abs(m.descuadre) > 0.011)
}

/** Turno según la hora del cierre: antes de las 16 h es Mañana (Heroica cierra cerca de las 14 y de las 20) */
export const turnoDe = (hora: string) => (Number(hora.split(':')[0]) < 16 ? 'Mañana' : 'Tarde')

/** Diferencia entre lo cargado del posnet y el Z en tarjeta + QR + Mercado Pago, o null */
export function diferenciaPosnet(lectura: LecturaArqueo, manual: CamposManualesArqueo): number | null {
  const cargados = [manual.posnet_tarjeta, manual.posnet_qr, manual.posnet_mercado_pago]
  if (cargados.every(v => v === '')) return null
  const posnet = cargados.reduce((s, v) => s + (Number(v) || 0), 0)
  const z = valorMedio(lectura, 'Tarjetas') + valorMedio(lectura, 'QR') + valorMedio(lectura, 'Mercado Pago')
  return Math.round((posnet - z) * 100) / 100
}

export const formatFechaCorta = (iso: string) => iso.split('-').reverse().join('/')

export function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
  if (n >= 1000) return `${Math.round(n / 1000).toLocaleString('es-AR')} mil`
  return String(n)
}

/** Avisa a la barra de consumo que hubo una lectura nueva */
export const EVENTO_CONSUMO_IA = 'consumo-ia-actualizado'
