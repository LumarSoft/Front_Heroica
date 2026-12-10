import type { CamposManualesArqueo, LecturaArqueo } from '@/lib/types'

export const MANUAL_VACIO: CamposManualesArqueo = {
  gastos: '',
  gastos_detalle: '',
  comandado: '',
  posnet_tarjeta: '',
  posnet_qr: '',
  posnet_mercado_pago: '',
  observaciones: '',
}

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
