import { createRrhhEndpoints } from './config-rrhh'

// Configuración de la API
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export type NotificacionEventoTipo =
  | 'solicitud_rrhh_creada'
  | 'solicitud_rrhh_aprobada'
  | 'solicitud_rrhh_rechazada'
  | 'pago_pendiente_creado'
  | 'pago_pendiente_aprobado'
  | 'pago_pendiente_rechazado'

// Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_URL}/api/auth/login`,
    VERIFY: `${API_URL}/api/auth/verify`,
    CHANGE_PASSWORD: `${API_URL}/api/auth/change-password`,
    VERIFY_2FA: `${API_URL}/api/auth/verify-2fa`,
    ENABLE_2FA: `${API_URL}/api/auth/enable-2fa`,
    CONFIRM_2FA: `${API_URL}/api/auth/confirm-2fa`,
    DISABLE_2FA: `${API_URL}/api/auth/disable-2fa`,
    RESET_2FA: `${API_URL}/api/auth/reset-2fa`,
    DISPOSITIVOS: `${API_URL}/api/auth/dispositivos`,
    DISPOSITIVO: (id: number) => `${API_URL}/api/auth/dispositivos/${id}`,
  },
  BASE_IMPOSITIVA: {
    GET: (f: { sucursalId: string; desde: string; hasta: string; impuesto: string; estado: string }) =>
      `${API_URL}/api/base-impositiva?${new URLSearchParams({
        sucursalId: f.sucursalId || 'todas',
        desde: f.desde,
        hasta: f.hasta,
        impuesto: f.impuesto,
        estado: f.estado,
      }).toString()}`,
  },
  SUCURSALES: {
    GET_ALL: `${API_URL}/api/sucursales`,
    GET_BY_ID: (id: number) => `${API_URL}/api/sucursales/${id}`,
    CREATE: `${API_URL}/api/sucursales`,
    UPDATE: (id: number) => `${API_URL}/api/sucursales/${id}`,
    DELETE: (id: number) => `${API_URL}/api/sucursales/${id}`,
    // Documentos (múltiples)
    GET_DOCUMENTOS: (id: number) => `${API_URL}/api/sucursales/${id}/documentos`,
    UPLOAD_DOCUMENTO: (id: number) => `${API_URL}/api/sucursales/${id}/documentos`,
    DOWNLOAD_DOCUMENTO: (sucursalId: number, docId: number) =>
      `${API_URL}/api/sucursales/${sucursalId}/documentos/${docId}/download`,
    DELETE_DOCUMENTO: (sucursalId: number, docId: number) =>
      `${API_URL}/api/sucursales/${sucursalId}/documentos/${docId}`,
  },
  MOVIMIENTOS: {
    GET_BY_SUCURSAL: (sucursalId: number, moneda: string = 'ARS') =>
      `${API_URL}/api/movimientos/${sucursalId}?moneda=${moneda}`,
    GET_TOTALES: (sucursalId: number, moneda: string = 'ARS') =>
      `${API_URL}/api/movimientos/${sucursalId}/totales?moneda=${moneda}`,
    GET_DEUDAS: (sucursalId: number, fechaInicio?: string, fechaFin?: string) => {
      const params = new URLSearchParams({ sucursalId: String(sucursalId) })
      if (fechaInicio) params.append('fechaInicio', fechaInicio)
      if (fechaFin) params.append('fechaFin', fechaFin)
      return `${API_URL}/api/movimientos/deudas?${params.toString()}`
    },
    EXPORT_DEUDAS_EXCEL: `${API_URL}/api/movimientos/deudas/export`,
    EXPORT_DEUDAS_SUCURSAL_EXCEL: (
      sucursalId: number,
      filtros: { fechaInicio?: string; fechaFin?: string; tipo: string; sucursal: string },
    ) => {
      const params = new URLSearchParams({ tipo: filtros.tipo, sucursal: filtros.sucursal })
      if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio)
      if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin)
      return `${API_URL}/api/movimientos/deudas/${sucursalId}/export?${params.toString()}`
    },
    GET_RESUMEN_DIARIO: (sucursalId: number | 'todas', moneda: string, fecha: string) =>
      `${API_URL}/api/movimientos/resumen-diario?sucursalId=${encodeURIComponent(sucursalId)}&moneda=${encodeURIComponent(moneda)}&fecha=${encodeURIComponent(fecha)}`,
    EMAIL_RESUMEN_DIARIO: `${API_URL}/api/movimientos/resumen-diario/email`,
    CREATE_EFECTIVO: `${API_URL}/api/movimientos/efectivo`,
    COMPRA_VENTA_DIVISAS: `${API_URL}/api/movimientos/compra-venta-divisas`,
    UPDATE: (id: number) => `${API_URL}/api/movimientos/${id}`,
    PATCH_COMENTARIO: (id: number) => `${API_URL}/api/movimientos/${id}/comentario`,
    UPDATE_ESTADO: (id: number) => `${API_URL}/api/movimientos/${id}/estado`,
    TOGGLE_DEUDA: (id: number) => `${API_URL}/api/movimientos/${id}/deuda`,
    UPDATE_ORDEN: (id: number) => `${API_URL}/api/movimientos/${id}/orden`,
    DELETE: (id: number) => `${API_URL}/api/movimientos/${id}`,
    BULK_DELETE: `${API_URL}/api/movimientos/bulk`,
    BULK_MOVER: `${API_URL}/api/movimientos/bulk/mover`,
    EXPORT_EXCEL: (sucursalId: number) => `${API_URL}/api/movimientos/${sucursalId}/export`,
    // Documentos
    GET_DOCUMENTOS: (id: number) => `${API_URL}/api/movimientos/${id}/documentos`,
    UPLOAD_DOCUMENTO: (id: number) => `${API_URL}/api/movimientos/${id}/documentos`,
    DOWNLOAD_DOCUMENTO: (movimientoId: number, docId: number) =>
      `${API_URL}/api/movimientos/${movimientoId}/documentos/${docId}/download`,
    DELETE_DOCUMENTO: (movimientoId: number, docId: number) =>
      `${API_URL}/api/movimientos/${movimientoId}/documentos/${docId}`,
  },
  PAGOS_PENDIENTES: {
    GET_ALL: `${API_URL}/api/pagos-pendientes/all`,
    GET_BY_SUCURSAL: (sucursalId: number) => `${API_URL}/api/pagos-pendientes/${sucursalId}`,
    CREATE: `${API_URL}/api/pagos-pendientes`,
    APROBAR: (id: number) => `${API_URL}/api/pagos-pendientes/${id}/aprobar`,
    RECHAZAR: (id: number) => `${API_URL}/api/pagos-pendientes/${id}/rechazar`,
    APROBAR_BULK: `${API_URL}/api/pagos-pendientes/bulk/aprobar`,
    RECHAZAR_BULK: `${API_URL}/api/pagos-pendientes/bulk/rechazar`,
    GET_HISTORIAL: (userId: number) => `${API_URL}/api/pagos-pendientes/historial/${userId}`,
    GET_MIS_SOLICITUDES: `${API_URL}/api/pagos-pendientes/mis-solicitudes`,
  },
  IMPORTACION_BANCARIA: {
    BANCOS_SOPORTADOS: `${API_URL}/api/importacion-bancaria/bancos`,
    PREVIEW: `${API_URL}/api/importacion-bancaria/preview`,
    CONFIRMAR: `${API_URL}/api/importacion-bancaria/confirmar`,
    HISTORIAL: (sucursalId: number) => `${API_URL}/api/importacion-bancaria/${sucursalId}/historial`,
    REVERTIR: (id: number) => `${API_URL}/api/importacion-bancaria/${id}/revertir`,
  },

  CIERRES_CAJA: {
    LISTA: `${API_URL}/api/cierres-caja`,
    LEER: `${API_URL}/api/cierres-caja/leer`,
    CSV: `${API_URL}/api/cierres-caja/csv`,
    EXCEL: `${API_URL}/api/cierres-caja/excel`,
    CONSUMO: `${API_URL}/api/cierres-caja/consumo`,
    PENDIENTES: `${API_URL}/api/cierres-caja/pendientes`,
    DIA: `${API_URL}/api/cierres-caja/dia`,
    IMAGEN: (id: number) => `${API_URL}/api/cierres-caja/${id}/imagen`,
    DETALLE: (id: number) => `${API_URL}/api/cierres-caja/${id}`,
    DELETE: (id: number) => `${API_URL}/api/cierres-caja/${id}`,
  },

  ABONO: {
    FACTURAS: `${API_URL}/api/abono/facturas`,
    ESTADO: `${API_URL}/api/abono/facturas/estado`,
    ABRIR: (id: number) => `${API_URL}/api/abono/facturas/${id}/abrir`,
    DELETE: (id: number) => `${API_URL}/api/abono/facturas/${id}`,
    HISTORIAL: `${API_URL}/api/abono/historial`,
  },

  PRESTAMOS: {
    SUCURSALES: `${API_URL}/api/prestamos/sucursales`,
    CREATE: `${API_URL}/api/prestamos`,
    ESTADO_CUENTA: (sucursalId: number, moneda: string) =>
      `${API_URL}/api/prestamos/${sucursalId}/estado-cuenta?moneda=${moneda}`,
    POR_CONFIRMAR: (sucursalId: number, caja: string, moneda: string) =>
      `${API_URL}/api/prestamos/${sucursalId}/por-confirmar?caja=${caja}&moneda=${moneda}`,
    PENDIENTES_DEVOLVER: (sucursalId: number, moneda: string) =>
      `${API_URL}/api/prestamos/${sucursalId}/pendientes-devolver?moneda=${moneda}`,
    ACEPTAR: (id: number) => `${API_URL}/api/prestamos/${id}/aceptar`,
    RECHAZAR: (id: number) => `${API_URL}/api/prestamos/${id}/rechazar`,
    CANCELAR: (id: number) => `${API_URL}/api/prestamos/${id}/cancelar`,
    ANULAR: (id: number) => `${API_URL}/api/prestamos/${id}/anular`,
    DEVOLVER: (id: number) => `${API_URL}/api/prestamos/${id}/devoluciones`,
    CONFIRMAR_DEVOLUCION: (id: number) => `${API_URL}/api/prestamos/devoluciones/${id}/confirmar`,
    RECHAZAR_DEVOLUCION: (id: number) => `${API_URL}/api/prestamos/devoluciones/${id}/rechazar`,
    ANULAR_DEVOLUCION: (id: number) => `${API_URL}/api/prestamos/devoluciones/${id}/anular`,
  },
  CAJA_BANCO: {
    GET_BY_SUCURSAL: (sucursalId: number, moneda: string = 'ARS') =>
      `${API_URL}/api/caja-banco/${sucursalId}?moneda=${moneda}`,
    GET_TOTALES: (sucursalId: number, moneda: string = 'ARS') =>
      `${API_URL}/api/caja-banco/${sucursalId}/totales?moneda=${moneda}`,
    CREATE: `${API_URL}/api/caja-banco`,
    UPDATE: (id: number) => `${API_URL}/api/caja-banco/${id}`,
    PATCH_COMENTARIO: (id: number) => `${API_URL}/api/caja-banco/${id}/comentario`,
    UPDATE_ESTADO: (id: number) => `${API_URL}/api/caja-banco/${id}/estado`,
    TOGGLE_DEUDA: (id: number) => `${API_URL}/api/caja-banco/${id}/deuda`,
    CHEQUE_RECHAZADO: (id: number) => `${API_URL}/api/caja-banco/${id}/cheque-rechazado`,
    UPDATE_ORDEN: (id: number) => `${API_URL}/api/caja-banco/${id}/orden`,
    DELETE: (id: number) => `${API_URL}/api/caja-banco/${id}`,
    BULK_DELETE: `${API_URL}/api/caja-banco/bulk`,
    BULK_MOVER: `${API_URL}/api/caja-banco/bulk/mover`,
    TRANSFERENCIA_INTERNA: `${API_URL}/api/caja-banco/transferencia-interna`,
    EXPORT_EXCEL: (sucursalId: number) => `${API_URL}/api/caja-banco/${sucursalId}/export`,
    // Documentos
    GET_DOCUMENTOS: (id: number) => `${API_URL}/api/caja-banco/${id}/documentos`,
    UPLOAD_DOCUMENTO: (id: number) => `${API_URL}/api/caja-banco/${id}/documentos`,
    DOWNLOAD_DOCUMENTO: (movimientoId: number, docId: number) =>
      `${API_URL}/api/caja-banco/${movimientoId}/documentos/${docId}/download`,
    DELETE_DOCUMENTO: (movimientoId: number, docId: number) =>
      `${API_URL}/api/caja-banco/${movimientoId}/documentos/${docId}`,
  },
  CONFIGURACION: {
    // Categorías
    CATEGORIAS: {
      GET_ALL: `${API_URL}/api/configuracion/categorias`,
      CREATE: `${API_URL}/api/configuracion/categorias`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/categorias/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/categorias/${id}`,
    },
    // Subcategorías
    SUBCATEGORIAS: {
      GET_ALL: `${API_URL}/api/configuracion/subcategorias`,
      GET_BY_CATEGORIA: (categoriaId: number) =>
        `${API_URL}/api/configuracion/subcategorias?categoria_id=${categoriaId}`,
      CREATE: `${API_URL}/api/configuracion/subcategorias`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/subcategorias/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/subcategorias/${id}`,
    },
    // Bancos
    BANCOS: {
      GET_ALL: `${API_URL}/api/configuracion/bancos`,
      CREATE: `${API_URL}/api/configuracion/bancos`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/bancos/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/bancos/${id}`,
    },
    // Medios de Pago
    MEDIOS_PAGO: {
      GET_ALL: `${API_URL}/api/configuracion/medios-pago`,
      CREATE: `${API_URL}/api/configuracion/medios-pago`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/medios-pago/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/medios-pago/${id}`,
    },
    // Descripciones
    DESCRIPCIONES: {
      GET_ALL: `${API_URL}/api/configuracion/descripciones`,
      GET_ACTIVE: `${API_URL}/api/configuracion/descripciones?activo=true`,
      CREATE: `${API_URL}/api/configuracion/descripciones`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/descripciones/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/descripciones/${id}`,
      UPDATE_LOTE: `${API_URL}/api/configuracion/descripciones/lote`,
      EXPORTAR: `${API_URL}/api/configuracion/descripciones/exportar`,
      IMPORTAR_PREVIEW: `${API_URL}/api/configuracion/descripciones/importar/preview`,
      IMPORTAR_CONFIRMAR: `${API_URL}/api/configuracion/descripciones/importar/confirmar`,
    },
    // Proveedores
    PROVEEDORES: {
      GET_ALL: `${API_URL}/api/configuracion/proveedores`,
      CREATE: `${API_URL}/api/configuracion/proveedores`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/proveedores/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/proveedores/${id}`,
      EXPORTAR: `${API_URL}/api/configuracion/proveedores/exportar`,
      IMPORTAR_PREVIEW: `${API_URL}/api/configuracion/proveedores/importar/preview`,
      IMPORTAR_CONFIRMAR: `${API_URL}/api/configuracion/proveedores/importar/confirmar`,
    },
    // Usuarios
    USUARIOS: {
      GET_ALL: `${API_URL}/api/configuracion/usuarios`,
      CREATE: `${API_URL}/api/configuracion/usuarios`,
      UPDATE_ROL: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}/rol`,
      TOGGLE_ACTIVO: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}/toggle-activo`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}`,
      GET_SUCURSALES: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}/sucursales`,
      UPDATE_SUCURSALES: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}/sucursales`,
      GET_MODULOS: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}/modulos`,
      UPDATE_MODULOS: (id: number) => `${API_URL}/api/configuracion/usuarios/${id}/modulos`,
    },
    // Módulos (catálogo)
    MODULOS: {
      GET_ALL: `${API_URL}/api/configuracion/modulos`,
    },
    // Roles
    ROLES: {
      GET_ALL: `${API_URL}/api/configuracion/roles`,
      CREATE: `${API_URL}/api/configuracion/roles`,
      UPDATE: (id: number) => `${API_URL}/api/configuracion/roles/${id}`,
      DELETE: (id: number) => `${API_URL}/api/configuracion/roles/${id}`,
    },
    // Permisos
    PERMISOS: {
      GET_ALL: `${API_URL}/api/configuracion/permisos`,
    },
  },
  REPORTES: {
    GET_BY_SUCURSAL: (sucursalId: number | string, startDate: string, endDate: string, moneda: string = 'ARS') =>
      `${API_URL}/api/reportes/${sucursalId}?startDate=${startDate}T00:00:00&endDate=${endDate}T23:59:59&moneda=${moneda}`,
    GET_ANUAL: (sucursalId: number | string, moneda: string = 'ARS') =>
      `${API_URL}/api/reportes/${sucursalId}/anual?moneda=${moneda}`,
    CORTE_BALANCE: (sucursalId: number | string, mes: string, moneda: string) =>
      `${API_URL}/api/reportes/${sucursalId}/corte-balance?mes=${encodeURIComponent(mes)}&moneda=${encodeURIComponent(moneda)}`,
    PLANTILLA_CORTE_BALANCE: `${API_URL}/api/reportes/corte-balance/plantilla`,
  },
  CUENTAS_BANCARIAS: {
    GET_BY_SUCURSAL: (sucursalId: number) => `${API_URL}/api/cuentas-bancarias/${sucursalId}`,
    CREATE: (sucursalId: number) => `${API_URL}/api/cuentas-bancarias/${sucursalId}`,
    UPDATE: (id: number) => `${API_URL}/api/cuentas-bancarias/${id}`,
    DELETE: (id: number) => `${API_URL}/api/cuentas-bancarias/${id}`,
  },
  TAREAS: {
    GET_ALL: `${API_URL}/api/tareas`,
    GET_USUARIOS: `${API_URL}/api/tareas/usuarios`,
    CREATE: `${API_URL}/api/tareas`,
    UPDATE: (id: number) => `${API_URL}/api/tareas/${id}`,
    UPDATE_ESTADO: (id: number) => `${API_URL}/api/tareas/${id}/estado`,
    ASIGNAR: (id: number) => `${API_URL}/api/tareas/${id}/asignar`,
    DELETE: (id: number) => `${API_URL}/api/tareas/${id}`,
    GET_COMENTARIOS: (id: number) => `${API_URL}/api/tareas/${id}/comentarios`,
    CREATE_COMENTARIO: (id: number) => `${API_URL}/api/tareas/${id}/comentarios`,
    DELETE_COMENTARIO: (id: number, comentarioId: number) => `${API_URL}/api/tareas/${id}/comentarios/${comentarioId}`,
  },
  ...createRrhhEndpoints(API_URL),
  NOTIFICACIONES: {
    MIS: `${API_URL}/api/notificaciones/mis`,
    CREATE: `${API_URL}/api/notificaciones`,
    LEER: `${API_URL}/api/notificaciones/leer`,
    EMAIL_DESTINATARIOS: (tipo: NotificacionEventoTipo, entidadId: number) =>
      `${API_URL}/api/notificaciones/email/destinatarios?tipo=${encodeURIComponent(tipo)}&entidad_id=${entidadId}`,
    EMAIL_ENVIAR: `${API_URL}/api/notificaciones/email/enviar`,
  },
}
