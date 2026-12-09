'use client'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { SucursalOpcion } from '@/lib/types'

const TODAS = 'todas'

interface Props {
  value: number | null
  onChange: (id: number | null) => void
  opciones: SucursalOpcion[]
  /** Si se pasa, agrega la opción "todas" con este texto */
  textoTodas?: string
  placeholder?: string
  className?: string
}

export function SucursalSelect({ value, onChange, opciones, textoTodas, placeholder, className }: Props) {
  return (
    <Select
      value={value === null ? (textoTodas ? TODAS : '') : String(value)}
      onValueChange={v => onChange(v === TODAS ? null : Number(v))}
    >
      <SelectTrigger className={className ?? 'h-10 w-full bg-white'}>
        <SelectValue placeholder={placeholder ?? 'Elegí la sucursal'} />
      </SelectTrigger>
      <SelectContent>
        {textoTodas && <SelectItem value={TODAS}>{textoTodas}</SelectItem>}
        {opciones.map(s => (
          <SelectItem key={s.id} value={String(s.id)}>
            {s.nombre}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
