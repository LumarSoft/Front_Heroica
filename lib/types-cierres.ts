// Cierres de caja leídos con IA (Arqueo Z de Hiopos). Ver /api/cierres-caja.

export interface MedioArqueo {
  medio: string
  calculado: number
  declarado: number
  descuadre: number
}

/** El ticket transcripto, con la forma del esquema de la API (solo lo que usa la preview) */
export interface LecturaArqueo {
  encabezado: {
    sucursal: string
    razon_social: string
    cuit: string
    usuario: string | null
    caja: number
    arqueo_z: number
    fecha: string
    hora: string
  }
  control_efectivo: {
    fianza: number
    ventas: number
    entradas: number
    salidas: number
    total_calculado: number
    total_declarado: number
    descuadre: number
    retirada: number
    nueva_fianza: number
  }
  resumen_moneda: MedioArqueo[]
  resumen_ventas: { importe_ventas: number; descuento: number; cargos: number; abonado: number; total: number }
  ventas_por_cajero: { cajero: string; ventas: number; importe: number }[]
  lecturas_dudosas: { campo: string; motivo: string }[]
  [seccion: string]: unknown
}

export interface ControlArqueo {
  regla: string
  ok: boolean
  detalle: string
}

/** Respuesta de POST /api/cierres-caja/leer */
export interface PreviewArqueo {
  lectura: LecturaArqueo
  controles: ControlArqueo[]
  estado: 'ok' | 'revisar'
  sucursal_sugerida_id: number | null
  duplicado: { id: number; fecha: string } | null
  consumo_id: number
  intentos: number
  segundos: number
}

/** Lo que se carga a mano porque no está en el Z. Montos como texto crudo de MontoInput. */
export interface CamposManualesArqueo {
  gastos: string
  gastos_detalle: string
  comandado: string
  posnet_tarjeta: string
  posnet_qr: string
  posnet_mercado_pago: string
  /** Plata contada del sobre cuando llega el arqueo físico (el "Saldo real" de la planilla) */
  efectivo_contado: string
  observaciones: string
}

/** Control del arqueo físico: pendiente hasta que llega el sobre y lo cuentan */
export type ControlFisico = 'pendiente' | 'controlado'

export type EstadoArqueoSubido = 'leyendo' | 'listo' | 'error' | 'guardando' | 'guardado'

/** Una imagen subida en la pantalla, con su lectura y lo que se cargó a mano */
export interface ArqueoSubido {
  clave: string
  archivo: File
  urlLocal: string
  estado: EstadoArqueoSubido
  error: string | null
  preview: PreviewArqueo | null
  sucursalId: number | null
  manual: CamposManualesArqueo
  /** Si ya llegó el arqueo físico y lo contaron; si no, se guarda pendiente */
  controlado: boolean
}

/** Un cierre guardado: GET /api/cierres-caja */
export interface CierreCaja {
  id: number
  sucursal_id: number
  sucursal_nombre: string
  fecha: string
  hora: string | null
  turno: string | null
  caja: number
  numero_z: number
  total: number
  efectivo: number
  descuadre_efectivo: number
  estado: 'ok' | 'revisar'
  controles_ok: number
  controles_total: number
  dif_posnet: number | null
  gastos: number | null
  comandado: number | null
  /** Comandado del día de la sucursal (suma de lo cargado en sus Z), o null si no lo cargaron */
  comandado_dia: number | null
  efectivo_dia: number | null
  cierres_dia: number
  /** Comandado del día − efectivo de todos los Z del día */
  dif_comandado_dia: number | null
  deberia_haber: number
  efectivo_contado: number | null
  dif_efectivo_contado: number | null
  control: ControlFisico
  tiene_imagen: boolean
  cargado_por_nombre: string | null
  created_at: string
}

/** Lo cargado a mano de un cierre guardado, como lo devuelve la API (números o null) */
export type CamposManualesGuardados = {
  [K in keyof CamposManualesArqueo]: K extends 'gastos_detalle' | 'observaciones' ? string | null : number | null
}

/** GET /api/cierres-caja/:id: un cierre para completarlo cuando llega el arqueo físico */
export interface CierreDetalle {
  id: number
  sucursal_id: number
  sucursal_nombre: string | null
  lectura: LecturaArqueo
  controles: ControlArqueo[]
  manual: CamposManualesGuardados
  deberia_haber: number
  control: ControlFisico
  controlado_at: string | null
  controlado_por_nombre: string | null
  tiene_imagen: boolean
  cargado_por_nombre: string | null
  created_at: string
}

/** GET /api/cierres-caja/dia: lo ya guardado de un día y sucursal, para el comandado del día */
export interface DiaCierres {
  cierres: number
  efectivo: number
  comandado: number | null
}

/** GET /api/cierres-caja/pendientes: la plata que falta contar en los cierres pendientes */
export interface ResumenPendientes {
  cantidad: number
  monto: number
  sin_gastos: number
  sucursales: { sucursal_id: number; sucursal_nombre: string; cantidad: number; monto: number; desde: string }[]
}

/** GET /api/cierres-caja/consumo: tokens del mes contra el plan (sin dólares) */
export interface ConsumoIa {
  mes: number
  anio: number
  lecturas: number
  tokens: number
  plan_tokens: number
}

export interface SucursalOpcion {
  id: number
  nombre: string
}
