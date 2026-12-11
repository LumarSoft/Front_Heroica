'use client'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/config'
import { openArchivo } from '@/lib/document-url'
import { downloadBlob, toDateOnly } from '@/lib/downloadBlob'
import type {
  ApiRespuesta,
  CamposManualesArqueo,
  CierreCaja,
  CierreDetalle,
  ControlFisico,
  ResumenPendientes,
  SucursalOpcion,
} from '@/lib/types'

export interface FiltroCierres {
  desde: string
  hasta: string
  /** Las fechas van contra la fecha del Z o contra el día en que se cargó */
  fechaPor: 'z' | 'carga'
  sucursalId: string
  control: ControlFisico | ''
}

export function filtroInicial(): FiltroCierres {
  const hoy = new Date()
  return {
    desde: toDateOnly(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
    hasta: toDateOnly(hoy),
    fechaPor: 'z',
    sucursalId: '',
    control: '',
  }
}

function query(f: FiltroCierres): string {
  const p = new URLSearchParams()
  if (f.desde) p.set('desde', f.desde)
  if (f.hasta) p.set('hasta', f.hasta)
  if (f.fechaPor === 'carga') p.set('fecha_por', 'carga')
  if (f.sucursalId) p.set('sucursal_id', f.sucursalId)
  if (f.control) p.set('control', f.control)
  return p.toString()
}

/** Parte del nombre del archivo descargado: "cargados_2026-12-11_2026-12-11_pendientes" */
function nombrePeriodo(f: FiltroCierres): string {
  const periodo = `${f.desde || 'inicio'}_${f.hasta || 'hoy'}`
  return `${f.fechaPor === 'carga' ? 'cargados_' : ''}${periodo}${f.control ? `_${f.control}s` : ''}`
}

export type FormatoDescarga = 'excel' | 'csv'

/** Cierres guardados con su filtro por fecha y sucursal, las descargas y las sucursales para elegir */
export function useCierresCaja() {
  const [filtro, setFiltro] = useState<FiltroCierres>(filtroInicial)
  const [cierres, setCierres] = useState<CierreCaja[]>([])
  const [pendientes, setPendientes] = useState<ResumenPendientes | null>(null)
  const [sucursales, setSucursales] = useState<SucursalOpcion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [descargando, setDescargando] = useState<FormatoDescarga | null>(null)

  const cargar = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const [res, resPendientes] = await Promise.all([
        apiFetch(`${API_ENDPOINTS.CIERRES_CAJA.LISTA}?${query(filtro)}`, { cache: 'no-store' }),
        apiFetch(API_ENDPOINTS.CIERRES_CAJA.PENDIENTES, { cache: 'no-store' }),
      ])
      const data: ApiRespuesta<CierreCaja[]> = await res.json()
      if (!res.ok || !data.success || !data.data) throw new Error(data.message || 'No se pudieron cargar los cierres')
      setCierres(data.data)
      const dataPendientes: ApiRespuesta<ResumenPendientes> = await resPendientes.json()
      setPendientes(resPendientes.ok && dataPendientes.success && dataPendientes.data ? dataPendientes.data : null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los cierres')
    } finally {
      setIsLoading(false)
    }
  }, [filtro])

  useEffect(() => {
    void cargar()
  }, [cargar])

  useEffect(() => {
    apiFetch(API_ENDPOINTS.SUCURSALES.GET_ALL)
      .then(res => res.json())
      .then((data: ApiRespuesta<SucursalOpcion[]>) => {
        if (data.success && data.data) setSucursales(data.data.map(s => ({ id: s.id, nombre: s.nombre })))
      })
      .catch(() => toast.error('No se pudieron cargar las sucursales'))
  }, [])

  /** Descarga con el filtro actual: la planilla en Excel (formato de Heroica) o el CSV completo */
  const descargar = useCallback(
    async (formato: FormatoDescarga) => {
      const excel = formato === 'excel'
      const url = excel ? API_ENDPOINTS.CIERRES_CAJA.EXCEL : API_ENDPOINTS.CIERRES_CAJA.CSV
      const mensajeError = excel ? 'No se pudo generar el Excel' : 'No se pudo generar el CSV'
      const periodo = nombrePeriodo(filtro)
      setDescargando(formato)
      try {
        const res = await apiFetch(`${url}?${query(filtro)}`, { cache: 'no-store' })
        if (!res.ok) throw new Error(mensajeError)
        downloadBlob(await res.blob(), excel ? `arqueos_${periodo}.xlsx` : `cierres-de-caja_${periodo}.csv`)
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : mensajeError)
      } finally {
        setDescargando(null)
      }
    },
    [filtro],
  )

  const eliminar = useCallback(
    async (c: CierreCaja) => {
      try {
        const res = await apiFetch(API_ENDPOINTS.CIERRES_CAJA.DELETE(c.id), { method: 'DELETE' })
        const data: ApiRespuesta<unknown> = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || 'No se pudo eliminar el cierre')
        toast.success('Cierre eliminado')
        await cargar()
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'No se pudo eliminar el cierre')
      }
    },
    [cargar],
  )

  const abrirImagen = useCallback((c: Pick<CierreCaja, 'id'>) => {
    openArchivo(API_ENDPOINTS.CIERRES_CAJA.IMAGEN(c.id)).catch((err: unknown) =>
      toast.error(err instanceof Error ? err.message : 'No se pudo abrir la imagen'),
    )
  }, [])

  /** Un cierre guardado completo, para completarlo cuando llega el arqueo físico */
  const obtener = useCallback(async (id: number): Promise<CierreDetalle> => {
    const res = await apiFetch(API_ENDPOINTS.CIERRES_CAJA.DETALLE(id), { cache: 'no-store' })
    const data: ApiRespuesta<CierreDetalle> = await res.json()
    if (!res.ok || !data.success || !data.data) throw new Error(data.message || 'No se pudo abrir el cierre')
    return data.data
  }, [])

  /** Guarda lo cargado del arqueo físico; devuelve true si se guardó */
  const actualizar = useCallback(
    async (id: number, manual: CamposManualesArqueo, controlado: boolean): Promise<boolean> => {
      try {
        const res = await apiFetch(API_ENDPOINTS.CIERRES_CAJA.DETALLE(id), {
          method: 'PUT',
          body: JSON.stringify({ ...manual, controlado }),
        })
        const data: ApiRespuesta<CierreDetalle> = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || 'No se pudo guardar el cierre')
        toast.success(controlado ? 'Cierre controlado' : 'Cierre guardado como pendiente')
        await cargar()
        return true
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'No se pudo guardar el cierre')
        return false
      }
    },
    [cargar],
  )

  return {
    filtro,
    setFiltro,
    cierres,
    pendientes,
    sucursales,
    isLoading,
    error,
    descargando,
    cargar,
    descargar,
    eliminar,
    abrirImagen,
    obtener,
    actualizar,
  }
}
