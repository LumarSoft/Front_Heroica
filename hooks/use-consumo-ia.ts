'use client'
import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { API_ENDPOINTS } from '@/lib/config'
import { EVENTO_CONSUMO_IA } from '@/lib/cierres'
import type { ApiRespuesta, ConsumoIa } from '@/lib/types'

/** Consumo de IA del mes para la barra del menú. Se actualiza con cada lectura. */
export function useConsumoIa(habilitado: boolean) {
  const [consumo, setConsumo] = useState<ConsumoIa | null>(null)

  const cargar = useCallback(async () => {
    try {
      const res = await apiFetch(API_ENDPOINTS.CIERRES_CAJA.CONSUMO, { cache: 'no-store' })
      const data: ApiRespuesta<ConsumoIa> = await res.json()
      if (res.ok && data.success && data.data) setConsumo(data.data)
    } catch {
      // La barra es informativa: si falla, no se muestra
    }
  }, [])

  useEffect(() => {
    if (!habilitado) return
    void cargar()
    const alActualizar = () => void cargar()
    window.addEventListener(EVENTO_CONSUMO_IA, alActualizar)
    return () => window.removeEventListener(EVENTO_CONSUMO_IA, alActualizar)
  }, [habilitado, cargar])

  return habilitado ? consumo : null
}
