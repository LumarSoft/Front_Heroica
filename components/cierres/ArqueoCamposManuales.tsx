'use client'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MontoInput } from '@/components/ui/monto-input'
import { formatMonto } from '@/lib/formatters'
import { comandadoDelDia, deberiaHaber, diferenciaContado, diferenciaPosnet, formatDiferencia } from '@/lib/cierres'
import { labelClasses } from '@/lib/dialog-styles'
import { cn } from '@/lib/utils'
import type { CamposManualesArqueo, DiaCierres, LecturaArqueo } from '@/lib/types'

interface Props {
  lectura: LecturaArqueo
  manual: CamposManualesArqueo
  controlado: boolean
  /** Lo ya guardado de ese día y sucursal, para el comandado del día (null si no hay o no se sabe) */
  dia: DiaCierres | null
  disabled: boolean
  onChange: (campo: keyof CamposManualesArqueo, valor: string) => void
  onControlado: (controlado: boolean) => void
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

/** Una diferencia en verde si es cero y en rojo si no */
function Diferencia({ valor, ok, mal }: { valor: number; ok: string; mal: string }) {
  return (
    <p className={valor === 0 ? 'text-xs text-emerald-700' : 'text-xs font-semibold text-rose-700'}>
      {valor === 0 ? ok : `${mal}: ${formatDiferencia(valor)}`}
    </p>
  )
}

/**
 * Lo que no está en el Z y llega con el arqueo físico: gastos, el efectivo contado del sobre, el
 * comandado y los cierres del posnet. Sin tildar "controlado", el cierre queda pendiente.
 */
export function ArqueoCamposManuales({ lectura, manual, controlado, dia, disabled, onChange, onControlado }: Props) {
  const ce = lectura.control_efectivo
  const salio = ce.retirada + ce.salidas - ce.entradas
  const gastos = manual.gastos === '' ? null : Number(manual.gastos) || 0
  const deberia = deberiaHaber(lectura, manual)
  const difContado = diferenciaContado(lectura, manual)
  const difPosnet = diferenciaPosnet(lectura, manual)
  const comandado = comandadoDelDia(lectura, manual, dia)
  const faltaContado = controlado && manual.efectivo_contado === ''
  const id = (campo: string) => `${lectura.encabezado.caja}-${lectura.encabezado.arqueo_z}-${campo}`

  return (
    <div className="rounded-xl border border-[#E0E0E0] bg-[#FAFBFC] p-3 space-y-3">
      <p className="text-xs font-semibold text-[#002868]">Arqueo físico y carga manual (no sale del Z)</p>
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
          <strong>sobre declarado {formatMonto(salio - gastos)}</strong>
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 items-end">
        <Monto
          id={id('contado')}
          label="Efectivo contado"
          value={manual.efectivo_contado}
          disabled={disabled}
          onChange={v => onChange('efectivo_contado', v)}
        />
        <div className="rounded-lg bg-white border border-[#E0E0E0] px-3 py-2">
          <p className="text-[11px] text-[#5A6070]">
            Debería haber (efectivo − gastos + fianza − nueva fianza)
            {gastos === null && ', sin gastos cargados'}
          </p>
          <p className="text-sm font-bold text-[#1A1A1A] tabular-nums">{formatMonto(deberia)}</p>
        </div>
      </div>
      {difContado !== null && (
        <Diferencia valor={difContado} ok="El efectivo contado coincide." mal="Contado contra lo que debería haber" />
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
        <Monto
          id={id('comandado')}
          label="Comandado del día"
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
        Si el local tiene más de un posnet, cargá la suma de todos los cierres del turno. El comandado va una sola vez
        por día, en cualquiera de los Z: se compara contra el efectivo de todos los Z de ese día.
      </p>
      {comandado !== null && (
        <Diferencia
          valor={comandado.diferencia}
          ok={`El comandado del día coincide con el efectivo de ${comandado.cierres} Z del día.`}
          mal={`Comandado del día ${formatMonto(comandado.comandado)} contra el efectivo de ${comandado.cierres} Z del día ${formatMonto(comandado.efectivo)}`}
        />
      )}
      {difPosnet !== null && (
        <Diferencia
          valor={difPosnet}
          ok="El posnet coincide con el Z en tarjeta + QR + Mercado Pago."
          mal="Posnet contra el Z (tarjeta + QR + Mercado Pago)"
        />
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

      <div
        className={cn(
          'flex items-start gap-2.5 rounded-lg border px-3 py-2.5',
          controlado ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50',
        )}
      >
        <Checkbox
          id={id('controlado')}
          checked={controlado}
          onCheckedChange={v => onControlado(v === true)}
          disabled={disabled}
          className="mt-0.5 bg-white"
        />
        <div className="space-y-0.5">
          <Label htmlFor={id('controlado')} className="text-sm font-semibold text-[#1A1A1A] cursor-pointer">
            Arqueo físico controlado
          </Label>
          <p className={cn('text-xs', faltaContado ? 'font-semibold text-rose-700' : 'text-[#5A6070]')}>
            {faltaContado
              ? 'Cargá el efectivo contado del sobre para marcarlo como controlado.'
              : controlado
                ? 'Ya se contó el sobre y se revisaron el posnet y los gastos.'
                : 'Queda pendiente hasta que llegue el arqueo físico. Lo completás después desde la lista.'}
          </p>
        </div>
      </div>
    </div>
  )
}
