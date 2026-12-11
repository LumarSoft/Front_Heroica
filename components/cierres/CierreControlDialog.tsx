'use client'
import { useEffect, useState } from 'react'
import { Image as ImageIcon, Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ErrorBanner } from '@/components/ui/error-banner'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { ArqueoValores } from '@/components/cierres/ArqueoValores'
import { ArqueoCamposManuales } from '@/components/cierres/ArqueoCamposManuales'
import { useDiaCierres } from '@/hooks/use-dia-cierres'
import { formatFechaCorta, manualATexto, turnoDe } from '@/lib/cierres'
import type { CamposManualesArqueo, CierreCaja, CierreDetalle } from '@/lib/types'

interface Props {
  /** El cierre de la lista a completar; null cierra el diálogo */
  cierre: CierreCaja | null
  onClose: () => void
  obtener: (id: number) => Promise<CierreDetalle>
  onGuardar: (id: number, manual: CamposManualesArqueo, controlado: boolean) => Promise<boolean>
  onAbrirImagen: (c: Pick<CierreCaja, 'id'>) => void
}

/** Completar un cierre guardado cuando llega el arqueo físico: efectivo contado, posnet, gastos */
export function CierreControlDialog({ cierre, onClose, obtener, onGuardar, onAbrirImagen }: Props) {
  const [detalle, setDetalle] = useState<CierreDetalle | null>(null)
  const [manual, setManual] = useState<CamposManualesArqueo | null>(null)
  const [controlado, setControlado] = useState(false)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!cierre) return
    let vigente = true
    setDetalle(null)
    setManual(null)
    setError('')
    obtener(cierre.id)
      .then(d => {
        if (!vigente) return
        setDetalle(d)
        setManual(manualATexto(d.manual))
        setControlado(d.control === 'controlado')
      })
      .catch((err: unknown) => vigente && setError(err instanceof Error ? err.message : 'No se pudo abrir el cierre'))
    return () => {
      vigente = false
    }
  }, [cierre, obtener])

  const guardar = async () => {
    if (!detalle || !manual) return
    setGuardando(true)
    const ok = await onGuardar(detalle.id, manual, controlado)
    setGuardando(false)
    if (ok) onClose()
  }

  const e = detalle?.lectura.encabezado
  const dia = useDiaCierres(detalle?.sucursal_id ?? null, e?.fecha ?? null, detalle?.id ?? null)
  const faltaContado = controlado && manual?.efectivo_contado === ''

  return (
    <Dialog open={cierre !== null} onOpenChange={abierto => !abierto && !guardando && onClose()}>
      <DialogContent className="sm:max-w-[760px] max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#1A1A1A]">
            {cierre ? `${cierre.sucursal_nombre} · Caja ${cierre.caja} · Z ${cierre.numero_z}` : 'Cierre'}
          </DialogTitle>
          <DialogDescription>
            {e
              ? `${formatFechaCorta(e.fecha)} ${e.hora} · ${turnoDe(e.hora)} · cargado por ${detalle?.cargado_por_nombre ?? '—'}`
              : 'Completá lo que llegó con el arqueo físico.'}
            {detalle?.control === 'controlado' &&
              detalle.controlado_por_nombre &&
              ` · controlado por ${detalle.controlado_por_nombre}`}
          </DialogDescription>
        </DialogHeader>

        {error && <ErrorBanner error={error} />}
        {!detalle && !error && (
          <div className="flex justify-center py-10">
            <LoadingSpinner />
          </div>
        )}

        {detalle && manual && (
          <div className="space-y-4">
            <ArqueoValores preview={detalle} />
            <ArqueoCamposManuales
              lectura={detalle.lectura}
              manual={manual}
              controlado={controlado}
              dia={dia}
              disabled={guardando}
              onChange={(campo, valor) => setManual(m => (m ? { ...m, [campo]: valor } : m))}
              onControlado={setControlado}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              {detalle.tiene_imagen ? (
                <Button variant="outline" size="sm" onClick={() => onAbrirImagen(detalle)}>
                  <ImageIcon className="h-3.5 w-3.5" /> Ver la imagen del Z
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onClose} disabled={guardando}>
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  className="bg-[#002868] text-white hover:bg-[#003d8f]"
                  onClick={() => void guardar()}
                  disabled={guardando || faltaContado}
                >
                  {guardando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  {controlado ? 'Guardar controlado' : 'Guardar pendiente'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
