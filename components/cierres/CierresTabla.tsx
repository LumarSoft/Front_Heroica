'use client'
import { Image as ImageIcon, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMonto } from '@/lib/formatters'
import { formatFechaCorta } from '@/lib/cierres'
import { cn } from '@/lib/utils'
import type { CierreCaja } from '@/lib/types'

interface Props {
  cierres: CierreCaja[]
  onAbrirImagen: (c: CierreCaja) => void
  onEliminar: (c: CierreCaja) => void
}

const montoClase = (n: number | null) =>
  cn('text-right tabular-nums', n !== null && n !== 0 && 'font-semibold text-rose-700')

/** Cierres guardados: un Arqueo Z por fila */
export function CierresTabla({ cierres, onAbrirImagen, onEliminar }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E0E0E0] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="bg-[#F5F7FB]">
            <TableHead>Fecha</TableHead>
            <TableHead>Turno</TableHead>
            <TableHead>Sucursal</TableHead>
            <TableHead className="text-right">Caja</TableHead>
            <TableHead className="text-right">Z</TableHead>
            <TableHead className="text-right">Efectivo</TableHead>
            <TableHead className="text-right">Descuadre</TableHead>
            <TableHead className="text-right">Total sin PedidosYa</TableHead>
            <TableHead className="text-right">Dif. posnet</TableHead>
            <TableHead>Lectura</TableHead>
            <TableHead>Cargado por</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {cierres.map(c => (
            <TableRow key={c.id}>
              <TableCell className="whitespace-nowrap">
                {formatFechaCorta(c.fecha)} <span className="text-[#5A6070]">{c.hora}</span>
              </TableCell>
              <TableCell>{c.turno}</TableCell>
              <TableCell className="whitespace-nowrap">{c.sucursal_nombre}</TableCell>
              <TableCell className="text-right">{c.caja}</TableCell>
              <TableCell className="text-right">{c.numero_z}</TableCell>
              <TableCell className="text-right tabular-nums">{formatMonto(c.efectivo)}</TableCell>
              <TableCell className={montoClase(c.descuadre_efectivo)}>{formatMonto(c.descuadre_efectivo)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatMonto(c.total)}</TableCell>
              <TableCell className={montoClase(c.dif_posnet)}>
                {c.dif_posnet === null ? '—' : formatMonto(c.dif_posnet)}
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
                    c.estado === 'ok' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800',
                  )}
                >
                  {c.estado === 'ok' ? 'OK' : 'A revisar'} {c.controles_ok}/{c.controles_total}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap text-[#5A6070]">{c.cargado_por_nombre ?? '—'}</TableCell>
              <TableCell className="whitespace-nowrap text-right">
                {c.tiene_imagen && (
                  <Button variant="ghost" size="icon" title="Ver la imagen" onClick={() => onAbrirImagen(c)}>
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  title="Eliminar (para volver a cargar este Z)"
                  className="text-rose-600 hover:text-rose-700"
                  onClick={() => onEliminar(c)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
