'use client'
import { Loader2, RotateCcw, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ArqueoValores } from '@/components/cierres/ArqueoValores'
import { ArqueoCamposManuales } from '@/components/cierres/ArqueoCamposManuales'
import { SucursalSelect } from '@/components/cierres/SucursalSelect'
import { useDiaCierres } from '@/hooks/use-dia-cierres'
import { formatFechaCorta, turnoDe } from '@/lib/cierres'
import type { ArqueoSubido, CamposManualesArqueo, SucursalOpcion } from '@/lib/types'

interface Props {
  item: ArqueoSubido
  sucursales: SucursalOpcion[]
  /** Cambia cuando se guarda un cierre: vuelve a pedir lo guardado del día */
  version: number
  onGuardar: (item: ArqueoSubido) => void
  onDescartar: (clave: string) => void
  onReintentar: (clave: string) => void
  onManual: (clave: string, campo: keyof CamposManualesArqueo, valor: string) => void
  onControlado: (clave: string, controlado: boolean) => void
  onSucursal: (clave: string, id: number | null) => void
}

function Estado({ item }: { item: ArqueoSubido }) {
  if (item.estado === 'leyendo')
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF0FF] px-2.5 py-1 text-xs font-semibold text-[#002868]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Leyendo con IA…
      </span>
    )
  if (item.estado === 'error')
    return (
      <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">No se pudo leer</span>
    )
  if (!item.preview) return null
  const ok = item.preview.controles.filter(c => c.ok).length
  return item.preview.estado === 'ok' ? (
    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
      OK · {ok}/{item.preview.controles.length} controles
    </span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
      A revisar · {ok}/{item.preview.controles.length} controles
    </span>
  )
}

/** Una imagen subida: la imagen al lado de lo que leyó la IA, la carga manual y guardar o descartar */
export function ArqueoPreviewCard({
  item,
  sucursales,
  version,
  onGuardar,
  onDescartar,
  onReintentar,
  onManual,
  onControlado,
  onSucursal,
}: Props) {
  const p = item.preview
  const e = p?.lectura.encabezado
  const guardando = item.estado === 'guardando'
  const faltaContado = item.controlado && item.manual.efectivo_contado === ''
  const dia = useDiaCierres(item.sucursalId, e?.fecha ?? null, null, version)

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <a href={item.urlLocal} target="_blank" rel="noreferrer" title="Ver la imagen completa" className="block">
          {/* <img> y no next/image: es la imagen local que eligió el usuario (blob:) */}
          <img
            src={item.urlLocal}
            alt={item.archivo.name}
            className="h-64 w-full rounded-lg border border-[#E0E0E0] object-cover object-top md:h-80"
          />
        </a>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-base font-bold text-[#1A1A1A]">
                {e ? `${e.sucursal} · Caja ${e.caja} · Z ${e.arqueo_z}` : item.archivo.name}
              </p>
              {e && (
                <p className="text-xs text-[#5A6070]">
                  {formatFechaCorta(e.fecha)} {e.hora} · {turnoDe(e.hora)} · {e.razon_social} · CUIT {e.cuit}
                  {p && ` · leído en ${p.segundos} s${p.intentos > 1 ? ' con relectura' : ''}`}
                </p>
              )}
            </div>
            <Estado item={item} />
          </div>

          {item.estado === 'error' && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-rose-700">{item.error}</p>
              <Button variant="outline" size="sm" onClick={() => onReintentar(item.clave)}>
                <RotateCcw className="h-3.5 w-3.5" /> Volver a leer
              </Button>
            </div>
          )}

          {p && (
            <>
              {p.duplicado && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                  Este Z ya está guardado (cierre del {formatFechaCorta(p.duplicado.fecha)}). Para cargarlo de nuevo,
                  eliminalo primero de la lista.
                </p>
              )}
              <div className="max-w-sm">
                <SucursalSelect
                  value={item.sucursalId}
                  onChange={id => onSucursal(item.clave, id)}
                  opciones={sucursales}
                  className="h-9 w-full bg-white"
                />
              </div>
              <ArqueoValores preview={p} />
              <ArqueoCamposManuales
                lectura={p.lectura}
                manual={item.manual}
                controlado={item.controlado}
                dia={dia}
                disabled={guardando}
                onChange={(campo, valor) => onManual(item.clave, campo, valor)}
                onControlado={v => onControlado(item.clave, v)}
              />
            </>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => onDescartar(item.clave)} disabled={guardando}>
              <Trash2 className="h-3.5 w-3.5" /> Descartar
            </Button>
            {p && (
              <Button
                size="sm"
                className="bg-[#002868] text-white hover:bg-[#003d8f]"
                onClick={() => onGuardar(item)}
                disabled={guardando || p.duplicado !== null || !item.sucursalId || faltaContado}
              >
                {guardando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                {item.controlado ? 'Guardar controlado' : 'Guardar pendiente'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
