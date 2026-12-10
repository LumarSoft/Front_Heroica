'use client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MontoInput } from '@/components/ui/monto-input'
import { formatMonto } from '@/lib/formatters'
import { diferenciaPosnet } from '@/lib/cierres'
import { labelClasses } from '@/lib/dialog-styles'
import type { CamposManualesArqueo, LecturaArqueo } from '@/lib/types'

interface Props {
  lectura: LecturaArqueo
  manual: CamposManualesArqueo
  disabled: boolean
  onChange: (campo: keyof CamposManualesArqueo, valor: string) => void
}

function Monto({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string
  label: string
  value: string
  disabled: boolean
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className={labelClasses}>
        {label}
      </Label>
      <MontoInput id={id} value={value} onChange={onChange} disabled={disabled} className="h-9 bg-white" />
    </div>
  )
}

/** Lo que no está en el Z: gastos de la retirada, comandado y los cierres del posnet para controlar */
export function ArqueoCamposManuales({ lectura, manual, disabled, onChange }: Props) {
  const ce = lectura.control_efectivo
  const salio = ce.retirada + ce.salidas - ce.entradas
  const gastos = manual.gastos === '' ? null : Number(manual.gastos) || 0
  const difPosnet = diferenciaPosnet(lectura, manual)
  const difComandado = manual.comandado === '' ? null : (Number(manual.comandado) || 0) - ce.ventas
  const id = (campo: string) => `${lectura.encabezado.caja}-${lectura.encabezado.arqueo_z}-${campo}`

  return (
    <div className="rounded-xl border border-[#E0E0E0] bg-[#FAFBFC] p-3 space-y-3">
      <p className="text-xs font-semibold text-[#002868]">Carga manual (no sale del Z)</p>
      <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-3">
        <Monto
          id={id('gastos')}
          label="Gastos"
          value={manual.gastos}
          disabled={disabled}
          onChange={v => onChange('gastos', v)}
        />
        <div className="space-y-1">
          <Label htmlFor={id('gastos-detalle')} className={labelClasses}>
            Detalle de gastos
          </Label>
          <Input
            id={id('gastos-detalle')}
            value={manual.gastos_detalle}
            onChange={e => onChange('gastos_detalle', e.target.value)}
            placeholder="Ej.: hielo $8.000, Uber $4.000"
            maxLength={500}
            disabled={disabled}
            className="h-9 bg-white"
          />
        </div>
      </div>
      {gastos !== null && (
        <p className="text-xs text-[#5A6070]">
          Salió de caja {formatMonto(salio)} − gastos {formatMonto(gastos)} ={' '}
          <strong>sobre {formatMonto(salio - gastos)}</strong>
        </p>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
        <Monto
          id={id('comandado')}
          label="Comandado"
          value={manual.comandado}
          disabled={disabled}
          onChange={v => onChange('comandado', v)}
        />
        <Monto
          id={id('posnet-tarjeta')}
          label="Posnet tarjeta"
          value={manual.posnet_tarjeta}
          disabled={disabled}
          onChange={v => onChange('posnet_tarjeta', v)}
        />
        <Monto
          id={id('posnet-qr')}
          label="Posnet QR"
          value={manual.posnet_qr}
          disabled={disabled}
          onChange={v => onChange('posnet_qr', v)}
        />
        <Monto
          id={id('posnet-mp')}
          label="Posnet Mercado Pago"
          value={manual.posnet_mercado_pago}
          disabled={disabled}
          onChange={v => onChange('posnet_mercado_pago', v)}
        />
      </div>
      <p className="text-xs text-[#5A6070]">
        Si el local tiene más de un posnet, cargá la suma de todos los cierres del turno.
      </p>
      {difComandado !== null && (
        <p className={difComandado === 0 ? 'text-xs text-emerald-700' : 'text-xs font-semibold text-rose-700'}>
          {difComandado === 0
            ? 'El comandado coincide con el efectivo del Z.'
            : `Comandado contra el efectivo del Z: diferencia de ${difComandado > 0 ? '+' : ''}${formatMonto(difComandado)}`}
        </p>
      )}
      {difPosnet !== null && (
        <p className={difPosnet === 0 ? 'text-xs text-emerald-700' : 'text-xs font-semibold text-rose-700'}>
          {difPosnet === 0
            ? 'El posnet coincide con el Z en tarjeta + QR + Mercado Pago.'
            : `Posnet contra el Z (tarjeta + QR + Mercado Pago): diferencia de ${difPosnet > 0 ? '+' : ''}${formatMonto(difPosnet)}`}
        </p>
      )}
      <div className="space-y-1">
        <Label htmlFor={id('obs')} className={labelClasses}>
          Observaciones
        </Label>
        <Input
          id={id('obs')}
          value={manual.observaciones}
          onChange={e => onChange('observaciones', e.target.value)}
          maxLength={1000}
          disabled={disabled}
          className="h-9 bg-white"
        />
      </div>
    </div>
  )
}
