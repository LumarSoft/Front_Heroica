'use client'
import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/config'
import type { ApiRespuesta, DiaCierres } from '@/lib/types'

/**
 * Lo ya guardado de un día y sucursal (sin el cierre que se edita), para comparar el comandado del día
 * contra el efectivo de todos los Z de ese día. `version` cambia cuando se guarda un cierre y obliga a
 * volver a pedirlo.
 */
export function useDiaCierres(
  sucursalId: number | null,
  fecha: string | null,
  excluirId: number | null,
  version = 0,
): DiaCierres | null {
  const [dia, setDia] = useState<DiaCierres | null>(null)

  useEffect(() => {
    if (!sucursalId || !fecha) {
      setDia(null)
      return
    }
    let vigente = true
    const p = new URLSearchParams({ sucursal_id: String(sucursalId), fecha })
    if (excluirId) p.set('excluir_id', String(excluirId))
    apiFetch(`${API_ENDPOINTS.CIERRES_CAJA.DIA}?${p.toString()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then((data: ApiRespuesta<DiaCierres>) => {
        if (vigente) setDia(data.success && data.data ? data.data : null)
      })
      .catch(() => {
        // Sin lo del día, la diferencia se calcula solo con este Z
        if (vigente) setDia(null)
      })
    return () => {
      vigente = false
    }
  }, [sucursalId, fecha, excluirId, version])

  return dia
}
