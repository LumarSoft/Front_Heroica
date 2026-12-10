'use client'
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SucursalSelect } from '@/components/cierres/SucursalSelect'
import { labelClasses } from '@/lib/dialog-styles'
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

/**
 * Filtro por fecha y sucursal de los cierres guardados y las descargas con ese filtro: la planilla
 * (Excel con el formato de Heroica, una hoja por sucursal) y el CSV con todas las columnas.
 */
export function CierresFiltros({ filtro, onFiltro, sucursales, descargando, hayCierres, onDescargar }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-3">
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
      <div className="space-y-1 w-60">
        <span className={labelClasses}>Sucursal</span>
        <SucursalSelect
          value={filtro.sucursalId ? Number(filtro.sucursalId) : null}
          onChange={id => onFiltro({ ...filtro, sucursalId: id ? String(id) : '' })}
          opciones={sucursales}
          textoTodas="Todas las sucursales"
          className="h-9 w-full bg-white"
        />
      </div>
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
  )
}
