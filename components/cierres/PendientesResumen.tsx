'use client'
import { CircleCheck, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatMonto } from '@/lib/formatters'
import { formatFechaCorta } from '@/lib/cierres'
import type { ResumenPendientes } from '@/lib/types'

interface Props {
  resumen: ResumenPendientes | null
  /** Filtra la lista a los pendientes: de una sucursal o de todas (null) */
  onVerPendientes: (sucursalId: number | null) => void
}

/** Cuánta plata falta contar: lo que debería haber en los sobres de los cierres pendientes */
export function PendientesResumen({ resumen, onVerPendientes }: Props) {
  if (!resumen) return null
  if (resumen.cantidad === 0)
    return (
      <p className="flex items-center gap-1.5 text-sm text-emerald-700">
        <CircleCheck className="h-4 w-4" /> No hay arqueos físicos pendientes de controlar.
      </p>
    )

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900">
            <Wallet className="h-4 w-4" /> Falta contar
          </p>
          <p className="text-2xl font-bold text-[#1A1A1A] tabular-nums">{formatMonto(resumen.monto)}</p>
          <p className="text-xs text-amber-900">
            en {resumen.cantidad} {resumen.cantidad === 1 ? 'cierre pendiente' : 'cierres pendientes'}, de todas las
            fechas
          </p>
        </div>
        <Button variant="outline" size="sm" className="bg-white" onClick={() => onVerPendientes(null)}>
          Ver pendientes
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {resumen.sucursales.map(s => (
          <Button
            key={s.sucursal_id}
            variant="outline"
            onClick={() => onVerPendientes(s.sucursal_id)}
            className="h-auto flex-col items-start gap-0 border-amber-200 bg-white px-3 py-1.5 hover:border-amber-400"
            title={`Ver los pendientes de ${s.sucursal_nombre}`}
          >
            <span className="text-xs font-normal text-[#5A6070]">
              {s.sucursal_nombre} · {s.cantidad} desde el {formatFechaCorta(s.desde)}
            </span>
            <span className="text-sm font-semibold text-[#1A1A1A] tabular-nums">{formatMonto(s.monto)}</span>
          </Button>
        ))}
      </div>

      <p className="text-xs text-amber-900">
        Es lo que debería haber en los sobres: efectivo del Z − gastos + fianza − nueva fianza.
        {resumen.sin_gastos > 0 &&
          ` ${resumen.sin_gastos} ${resumen.sin_gastos === 1 ? 'no tiene' : 'no tienen'} los gastos cargados: ahí el monto incluye lo que se gastó.`}
      </p>
    </div>
  )
}
