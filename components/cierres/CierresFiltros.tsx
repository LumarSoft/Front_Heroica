'use client'
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SucursalSelect } from '@/components/cierres/SucursalSelect'
import { labelClasses } from '@/lib/dialog-styles'
import { toDateOnly } from '@/lib/downloadBlob'
import { cn } from '@/lib/utils'
import type { FiltroCierres, FormatoDescarga } from '@/hooks/use-cierres-caja'
import type { SucursalOpcion } from '@/lib/types'

interface Props {
  filtro: FiltroCierres
  onFiltro: (f: FiltroCierres) => void
  sucursales: SucursalOpcion[]
  descargando: FormatoDescarga | null
  hayCierres: boolean
  onDescargar: (formato: FormatoDescarga) => void
}

const TODOS = 'todos'

/** Atajos de fecha: aplican a la fecha del Z o a la de carga, según el filtro */
function atajos(): { nombre: string; desde: string; hasta: string }[] {
  const hoy = new Date()
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1)
  return [
    { nombre: 'Hoy', desde: toDateOnly(hoy), hasta: toDateOnly(hoy) },
    { nombre: 'Ayer', desde: toDateOnly(ayer), hasta: toDateOnly(ayer) },
    {
      nombre: 'Este mes',
      desde: toDateOnly(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
      hasta: toDateOnly(hoy),
    },
  ]
}

/**
 * Filtro de los cierres guardados (fechas del Z o de carga, sucursal y arqueo físico) y las
 * descargas con ese filtro: la planilla (Excel con el formato de Heroica) y el CSV completo.
 */
export function CierresFiltros({ filtro, onFiltro, sucursales, descargando, hayCierres, onDescargar }: Props) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <span className={labelClasses}>Fechas por</span>
          <Select
            value={filtro.fechaPor}
            onValueChange={v => onFiltro({ ...filtro, fechaPor: v === 'carga' ? 'carga' : 'z' })}
          >
            <SelectTrigger className="h-9 w-40 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="z">Fecha del Z</SelectItem>
              <SelectItem value="carga">Fecha de carga</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cierres-desde" className={labelClasses}>
            Desde
          </Label>
          <Input
            id="cierres-desde"
            type="date"
            value={filtro.desde}
            onChange={e => onFiltro({ ...filtro, desde: e.target.value })}
            className="h-9 w-40 bg-white"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cierres-hasta" className={labelClasses}>
            Hasta
          </Label>
          <Input
            id="cierres-hasta"
            type="date"
            value={filtro.hasta}
            onChange={e => onFiltro({ ...filtro, hasta: e.target.value })}
            className="h-9 w-40 bg-white"
          />
        </div>
        <div className="space-y-1 w-56">
          <span className={labelClasses}>Sucursal</span>
          <SucursalSelect
            value={filtro.sucursalId ? Number(filtro.sucursalId) : null}
            onChange={id => onFiltro({ ...filtro, sucursalId: id ? String(id) : '' })}
            opciones={sucursales}
            textoTodas="Todas las sucursales"
            className="h-9 w-full bg-white"
          />
        </div>
        <div className="space-y-1">
          <span className={labelClasses}>Arqueo físico</span>
          <Select
            value={filtro.control || TODOS}
            onValueChange={v => onFiltro({ ...filtro, control: v === 'pendiente' || v === 'controlado' ? v : '' })}
          >
            <SelectTrigger className="h-9 w-40 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos</SelectItem>
              <SelectItem value="pendiente">Pendientes</SelectItem>
              <SelectItem value="controlado">Controlados</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {atajos().map(a => {
          const activo = filtro.desde === a.desde && filtro.hasta === a.hasta
          return (
            <Button
              key={a.nombre}
              variant="outline"
              size="sm"
              className={cn('h-8', activo && 'border-[#002868] bg-[#EAF0FF] text-[#002868]')}
              onClick={() => onFiltro({ ...filtro, desde: a.desde, hasta: a.hasta })}
            >
              {a.nombre}
            </Button>
          )
        })}
        <span className="text-xs text-[#5A6070]">
          {filtro.fechaPor === 'carga'
            ? 'Por fecha de carga: lo que se subió esos días, aunque sean Z anteriores.'
            : 'Por fecha del Z: el día del ticket.'}
        </span>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => onDescargar('csv')} disabled={descargando !== null || !hayCierres}>
            {descargando === 'csv' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            CSV completo
          </Button>
          <Button
            className="bg-[#002868] text-white hover:bg-[#003d8f]"
            onClick={() => onDescargar('excel')}
            disabled={descargando !== null || !hayCierres}
          >
            {descargando === 'excel' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4" />
            )}
            Descargar planilla
          </Button>
        </div>
      </div>
    </div>
  )
}
