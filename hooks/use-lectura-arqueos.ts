'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/config'
import { EVENTO_CONSUMO_IA, MANUAL_VACIO } from '@/lib/cierres'
import type { ApiRespuesta, ArqueoSubido, CamposManualesArqueo, PreviewArqueo } from '@/lib/types'

const LECTURAS_EN_PARALELO = 2
const MAX_BYTES = 5 * 1024 * 1024
const TIPOS = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Imágenes de Arqueo Z subidas en la pantalla: cada una se lee con IA (de a dos a la vez),
 * queda en preview para revisar y completar a mano, y se guarda o se descarta.
 */
export function useLecturaArqueos(onGuardado: () => void) {
  const [items, setItems] = useState<ArqueoSubido[]>([])
  const archivos = useRef(new Map<string, File>())
  const cola = useRef<string[]>([])
  const activos = useRef(0)

  const actualizar = useCallback((clave: string, cambios: Partial<ArqueoSubido>) => {
    setItems(prev => prev.map(i => (i.clave === clave ? { ...i, ...cambios } : i)))
  }, [])

  const leer = useCallback(
    async (clave: string) => {
      const archivo = archivos.current.get(clave)
      if (!archivo) return
      actualizar(clave, { estado: 'leyendo', error: null })
      try {
        const fd = new FormData()
        fd.append('file', archivo)
        const res = await apiFetch(API_ENDPOINTS.CIERRES_CAJA.LEER, { method: 'POST', body: fd })
        const data: ApiRespuesta<PreviewArqueo> = await res.json()
        if (!res.ok || !data.success || !data.data) throw new Error(data.message || 'No se pudo leer el arqueo')
        const preview = data.data
        actualizar(clave, { estado: 'listo', preview, sucursalId: preview.sucursal_sugerida_id })
      } catch (err: unknown) {
        actualizar(clave, { estado: 'error', error: err instanceof Error ? err.message : 'No se pudo leer el arqueo' })
      } finally {
        window.dispatchEvent(new Event(EVENTO_CONSUMO_IA))
      }
    },
    [actualizar],
  )

  const bombear = useCallback(() => {
    while (activos.current < LECTURAS_EN_PARALELO && cola.current.length > 0) {
      const clave = cola.current.shift()!
      activos.current++
      void leer(clave).finally(() => {
        activos.current--
        bombear()
      })
    }
  }, [leer])

  const agregar = useCallback(
    (files: File[]) => {
      const nuevos: ArqueoSubido[] = []
      for (const archivo of files) {
        if (!TIPOS.includes(archivo.type)) {
          toast.error(`${archivo.name}: solo se aceptan imágenes JPG, PNG o WebP`)
          continue
        }
        if (archivo.size > MAX_BYTES) {
          toast.error(`${archivo.name}: la imagen supera los 5 MB`)
          continue
        }
        const clave = `${Date.now()}-${Math.random().toString(36).slice(2)}`
        archivos.current.set(clave, archivo)
        nuevos.push({
          clave,
          archivo,
          urlLocal: URL.createObjectURL(archivo),
          estado: 'leyendo',
          error: null,
          preview: null,
          sucursalId: null,
          manual: { ...MANUAL_VACIO },
          controlado: false,
        })
        cola.current.push(clave)
      }
      if (nuevos.length === 0) return
      setItems(prev => [...nuevos, ...prev])
      bombear()
    },
    [bombear],
  )

  const reintentar = useCallback(
    (clave: string) => {
      cola.current.push(clave)
      actualizar(clave, { estado: 'leyendo', error: null })
      bombear()
    },
    [actualizar, bombear],
  )

  const cambiarManual = useCallback((clave: string, campo: keyof CamposManualesArqueo, valor: string) => {
    setItems(prev => prev.map(i => (i.clave === clave ? { ...i, manual: { ...i.manual, [campo]: valor } } : i)))
  }, [])

  const cambiarControlado = useCallback(
    (clave: string, controlado: boolean) => actualizar(clave, { controlado }),
    [actualizar],
  )

  const cambiarSucursal = useCallback(
    (clave: string, sucursalId: number | null) => actualizar(clave, { sucursalId }),
    [actualizar],
  )

  const descartar = useCallback((clave: string) => {
    setItems(prev => {
      const item = prev.find(i => i.clave === clave)
      if (item) URL.revokeObjectURL(item.urlLocal)
      return prev.filter(i => i.clave !== clave)
    })
    archivos.current.delete(clave)
  }, [])

  const guardar = useCallback(
    async (item: ArqueoSubido) => {
      if (!item.preview) return
      if (!item.sucursalId) {
        toast.error('Elegí la sucursal del cierre')
        return
      }
      actualizar(item.clave, { estado: 'guardando' })
      try {
        const fd = new FormData()
        fd.append('file', item.archivo)
        fd.append(
          'datos',
          JSON.stringify({
            sucursal_id: item.sucursalId,
            lectura: item.preview.lectura,
            consumo_id: item.preview.consumo_id,
            ...item.manual,
            controlado: item.controlado,
          }),
        )
        const res = await apiFetch(API_ENDPOINTS.CIERRES_CAJA.LISTA, { method: 'POST', body: fd })
        const data: ApiRespuesta<{ id: number }> = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || 'No se pudo guardar el cierre')
        actualizar(item.clave, { estado: 'guardado' })
        const { caja, arqueo_z } = item.preview.lectura.encabezado
        toast.success(`Caja ${caja} · Z ${arqueo_z} guardado ${item.controlado ? 'como controlado' : 'como pendiente'}`)
        onGuardado()
      } catch (err: unknown) {
        actualizar(item.clave, { estado: 'listo' })
        toast.error(err instanceof Error ? err.message : 'No se pudo guardar el cierre')
      }
    },
    [actualizar, onGuardado],
  )

  // Libera las imágenes locales al salir de la pantalla
  const itemsRef = useRef<ArqueoSubido[]>([])
  useEffect(() => {
    itemsRef.current = items
  }, [items])
  useEffect(() => () => itemsRef.current.forEach(i => URL.revokeObjectURL(i.urlLocal)), [])

  const pendientes = useMemo(() => items.filter(i => i.estado !== 'guardado'), [items])
  const guardados = useMemo(() => items.filter(i => i.estado === 'guardado'), [items])

  return {
    pendientes,
    guardados,
    agregar,
    reintentar,
    cambiarManual,
    cambiarControlado,
    cambiarSucursal,
    descartar,
    guardar,
  }
}
