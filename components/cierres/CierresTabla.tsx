'use client'
import { ClipboardCheck, Image as ImageIcon, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMonto } from '@/lib/formatters'
import { formatDiferencia, formatFechaCorta } from '@/lib/cierres'
import { cn } from '@/lib/utils'
import type { CierreCaja } from '@/lib/types'

interface Props {
  cierres: CierreCaja[]
  onCompletar: (c: CierreCaja) => void
  onAbrirImagen: (c: CierreCaja) => void
  onEliminar: (c: CierreCaja) => void
}

const montoClase = (n: number | null) =>
  cn('text-right tabular-nums', n !== null && n !== 0 && 'font-semibold text-rose-700')

/** Una diferencia con signo, o una raya si todavía no se cargó */
const diferencia = (n: number | null) => (n === null ? '—' : formatDiferencia(n))

/** Cómo sale la diferencia del comandado: es del día entero, no de este Z */
const detalleComandado = (c: CierreCaja) =>
  c.comandado_dia === null || c.efectivo_dia === null
    ? 'Sin comandado cargado ese día'
    : `Comandado del día ${formatMonto(c.comandado_dia)} − efectivo de ${c.cierres_dia} Z del día ${formatMonto(c.efectivo_dia)}`

function ControlFisico({ c }: { c: CierreCaja }) {
  const controlado = c.control === 'controlado'
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        controlado ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800',
      )}
    >
      {controlado ? 'Controlado' : 'Pendiente'}
    </span>
  )
}

/** Cierres guardados: un Arqueo Z por fila, con el control del arqueo físico */
export function CierresTabla({ cierres, onCompletar, onAbrirImagen, onEliminar }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E0E0E0] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="bg-[#F5F7FB]">
            <TableHead>Fecha</TableHead>
            <TableHead>Sucursal</TableHead>
            <TableHead className="text-right">Caja · Z</TableHead>
            <TableHead className="text-right">Efectivo</TableHead>
            <TableHead className="text-right">Descuadre del Z</TableHead>
            <TableHead className="text-right">Total sin PedidosYa</TableHead>
            <TableHead className="text-right">Debería haber</TableHead>
            <TableHead className="text-right">Dif. contado</TableHead>
            <TableHead className="text-right">Dif. posnet</TableHead>
            <TableHead className="text-right">Dif. comandado (día)</TableHead>
            <TableHead>Lectura</TableHead>
            <TableHead>Arqueo físico</TableHead>
            <TableHead>Cargado por</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {cierres.map(c => (
            <TableRow key={c.id}>
              <TableCell className="whitespace-nowrap">
                {formatFechaCorta(c.fecha)} <span className="text-[#5A6070]">{c.hora}</span>
                {c.turno && <p className="text-xs text-[#5A6070]">{c.turno}</p>}
              </TableCell>
              <TableCell className="whitespace-nowrap">{c.sucursal_nombre}</TableCell>
              <TableCell className="text-right whitespace-nowrap">
                {c.caja} · {c.numero_z}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatMonto(c.efectivo)}</TableCell>
              <TableCell className={montoClase(c.descuadre_efectivo)}>{formatMonto(c.descuadre_efectivo)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatMonto(c.total)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatMonto(c.deberia_haber)}</TableCell>
              <TableCell className={montoClase(c.dif_efectivo_contado)}>{diferencia(c.dif_efectivo_contado)}</TableCell>
              <TableCell className={montoClase(c.dif_posnet)}>{diferencia(c.dif_posnet)}</TableCell>
              <TableCell className={montoClase(c.dif_comandado_dia)} title={detalleComandado(c)}>
                {diferencia(c.dif_comandado_dia)}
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
              <TableCell>
                <ControlFisico c={c} />
              </TableCell>
              <TableCell className="whitespace-nowrap text-[#5A6070]">{c.cargado_por_nombre ?? '—'}</TableCell>
              <TableCell className="whitespace-nowrap text-right">
                {c.control === 'pendiente' ? (
                  <Button variant="outline" size="sm" className="mr-1" onClick={() => onCompletar(c)}>
                    <ClipboardCheck className="h-3.5 w-3.5" /> Completar
                  </Button>
                ) : (
                  <Button variant="ghost" size="icon" title="Editar lo cargado" onClick={() => onCompletar(c)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                )}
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
