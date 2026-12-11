'use client'
import { AlertTriangle, CircleCheck, CircleX } from 'lucide-react'
import { formatMonto } from '@/lib/formatters'
import { alertasDeCaja, totalSinPedidosYa, valorMedio } from '@/lib/cierres'
import type { PreviewArqueo } from '@/lib/types'

interface Props {
  /** La lectura y sus controles: de la preview o de un cierre guardado */
  preview: Pick<PreviewArqueo, 'lectura' | 'controles'>
}

/** Lo que salió del ticket: importes principales, alertas de caja y lo que no cerró */
export function ArqueoValores({ preview }: Props) {
  const l = preview.lectura
  const ce = l.control_efectivo
  const valores: [string, number][] = [
    ['Efectivo', ce.ventas],
    ['Salidas', ce.salidas],
    ['Retirada', ce.retirada],
    ['Salió de caja', ce.retirada + ce.salidas - ce.entradas],
    ['Descuadre efectivo', ce.descuadre],
    ['Tarjeta', valorMedio(l, 'Tarjetas')],
    ['QR', valorMedio(l, 'QR')],
    ['Mercado Pago', valorMedio(l, 'Mercado Pago')],
    ['Online', valorMedio(l, 'Online')],
    ['PedidosYa', valorMedio(l, 'PedidosYa')],
  ]
  const alertas = alertasDeCaja(l)
  const fallidos = preview.controles.filter(c => !c.ok)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(125px,1fr))] gap-2">
        {valores.map(([nombre, valor]) => (
          <div key={nombre} className="rounded-lg bg-[#F5F7FB] px-3 py-2">
            <p className="text-[11px] text-[#5A6070]">{nombre}</p>
            <p className="text-sm font-semibold text-[#1A1A1A] tabular-nums">{formatMonto(valor)}</p>
          </div>
        ))}
        <div className="rounded-lg bg-[#002868] px-3 py-2 text-white">
          <p className="text-[11px] text-white/70">Total sin PedidosYa</p>
          <p className="text-sm font-bold tabular-nums">{formatMonto(totalSinPedidosYa(l))}</p>
        </div>
      </div>

      {alertas.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <p className="font-semibold flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> Diferencias de caja en el ticket
          </p>
          <ul className="mt-1 space-y-0.5">
            {alertas.map(m => (
              <li key={m.medio}>
                {m.medio}: declarado {formatMonto(m.declarado)}, calculado {formatMonto(m.calculado)} (
                {m.descuadre > 0 ? '+' : ''}
                {formatMonto(m.descuadre)})
              </li>
            ))}
          </ul>
        </div>
      )}

      {fallidos.length > 0 ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
          <p className="font-semibold flex items-center gap-1.5">
            <CircleX className="h-3.5 w-3.5" /> Sumas del ticket que no cierran: revisá estos números contra la imagen
          </p>
          <ul className="mt-1 space-y-0.5">
            {fallidos.map(c => (
              <li key={c.regla}>
                {c.regla}: {c.detalle}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-emerald-700 flex items-center gap-1.5">
          <CircleCheck className="h-3.5 w-3.5" /> Las {preview.controles.length} sumas del propio ticket cierran.
        </p>
      )}

      {l.lecturas_dudosas.length > 0 && (
        <details className="text-xs text-[#5A6070]">
          <summary className="cursor-pointer select-none">
            La IA marcó {l.lecturas_dudosas.length}{' '}
            {l.lecturas_dudosas.length === 1 ? 'lectura dudosa' : 'lecturas dudosas'}
          </summary>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {l.lecturas_dudosas.map(d => (
              <li key={`${d.campo}-${d.motivo}`}>
                <span className="font-medium">{d.campo}</span>: {d.motivo}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
