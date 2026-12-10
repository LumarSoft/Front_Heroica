'use client'

import { useState } from 'react'
import { ScanLine } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useCierresCaja } from '@/hooks/use-cierres-caja'
import { useLecturaArqueos } from '@/hooks/use-lectura-arqueos'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { formatFechaCorta } from '@/lib/cierres'
import { AccessDenied } from '@/components/ui/access-denied'
import { DeleteDialog } from '@/components/ui/delete-dialog'
import { ErrorBanner } from '@/components/ui/error-banner'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { SubirArqueos } from '@/components/cierres/SubirArqueos'
import { ArqueoPreviewCard } from '@/components/cierres/ArqueoPreviewCard'
import { CierresFiltros } from '@/components/cierres/CierresFiltros'
import { CierresTabla } from '@/components/cierres/CierresTabla'
import type { CierreCaja } from '@/lib/types'

/** Cierres de caja: solo superadmins */
export default function CierresCajaPage() {
  const isSuperAdmin = useAuthStore(state => state.isSuperAdmin())
  if (!isSuperAdmin) {
    return (
      <div className="p-4 sm:p-8 max-w-5xl mx-auto">
        <AccessDenied resource="los cierres de caja" backUrl="/home" />
      </div>
    )
  }
  return <CierresCaja />
}

/** Sube los Arqueo Z, los lee con IA, muestra la preview para revisar y guarda; abajo, lo guardado y el CSV */
function CierresCaja() {
  useDocumentTitle('Cierres de caja')
  const datos = useCierresCaja()
  const lectura = useLecturaArqueos(datos.cargar)
  const [aEliminar, setAEliminar] = useState<CierreCaja | null>(null)

  const confirmarEliminar = () => {
    if (!aEliminar) return
    const c = aEliminar
    setAEliminar(null)
    void datos.eliminar(c)
  }

  let lista: React.ReactNode
  if (datos.isLoading && datos.cierres.length === 0) {
    lista = (
      <div className="flex justify-center py-10">
        <LoadingSpinner />
      </div>
    )
  } else if (datos.cierres.length === 0) {
    lista = datos.error ? null : (
      <p className="rounded-2xl border border-dashed border-[#E0E0E0] bg-[#FAFBFC] p-8 text-center text-sm text-[#5A6070]">
        No hay cierres guardados con este filtro.
      </p>
    )
  } else {
    lista = <CierresTabla cierres={datos.cierres} onAbrirImagen={datos.abrirImagen} onEliminar={setAEliminar} />
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-3xl font-bold text-[#002868] flex items-center gap-3">
          <ScanLine className="h-7 w-7" />
          Cierres de caja
        </h1>
        <p className="text-sm text-[#666666]">
          Subí la imagen del Arqueo Z de Hiopos: la IA la transcribe, verifica las sumas del propio ticket y te muestra
          el resultado para revisar y completar antes de guardar.
        </p>
      </div>

      <SubirArqueos onArchivos={lectura.agregar} />

      {lectura.pendientes.length > 0 && (
        <div className="space-y-4">
          {lectura.pendientes.map(item => (
            <ArqueoPreviewCard
              key={item.clave}
              item={item}
              sucursales={datos.sucursales}
              onGuardar={lectura.guardar}
              onDescartar={lectura.descartar}
              onReintentar={lectura.reintentar}
              onManual={lectura.cambiarManual}
              onSucursal={lectura.cambiarSucursal}
            />
          ))}
        </div>
      )}

      {lectura.guardados.length > 0 && (
        <p className="text-xs text-emerald-700">
          Guardados en esta carga: {lectura.guardados.length}. Ya figuran en la lista de abajo.
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#1A1A1A]">Cierres guardados</h2>
        <CierresFiltros
          filtro={datos.filtro}
          onFiltro={datos.setFiltro}
          sucursales={datos.sucursales}
          descargando={datos.descargando}
          hayCierres={datos.cierres.length > 0}
          onDescargar={formato => void datos.descargar(formato)}
        />
        {datos.error && <ErrorBanner error={datos.error} />}
        {lista}
      </section>

      <DeleteDialog
        open={aEliminar !== null}
        nombre={
          aEliminar
            ? `${aEliminar.sucursal_nombre} · Caja ${aEliminar.caja} · Z ${aEliminar.numero_z} del ${formatFechaCorta(aEliminar.fecha)}`
            : ''
        }
        onConfirm={confirmarEliminar}
        onCancel={() => setAEliminar(null)}
      />
    </div>
  )
}
