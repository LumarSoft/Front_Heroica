'use client'
import { useRef, useState } from 'react'
import { ImageUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  onArchivos: (files: File[]) => void
}

/** Zona para soltar o elegir las imágenes de los Arqueo Z (varias a la vez) */
export function SubirArqueos({ onArchivos }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [encima, setEncima] = useState(false)

  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      onDragOver={e => {
        e.preventDefault()
        setEncima(true)
      }}
      onDragLeave={() => setEncima(false)}
      onDrop={e => {
        e.preventDefault()
        setEncima(false)
        onArchivos(Array.from(e.dataTransfer.files))
      }}
      className={cn(
        'w-full rounded-2xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer',
        encima ? 'border-[#002868] bg-[#EAF0FF]' : 'border-[#C9D4EA] bg-[#FAFBFC] hover:border-[#002868]/60',
      )}
    >
      <ImageUp className="mx-auto h-9 w-9 text-[#002868]" />
      <p className="mt-3 text-sm font-semibold text-[#1A1A1A]">
        Soltá acá las imágenes de los Arqueo Z o hacé clic para elegirlas
      </p>
      <p className="mt-1 text-xs text-[#5A6070]">
        JPG, PNG o WebP, hasta 5 MB cada una. Se leen con IA y quedan en preview para revisar antes de guardar.
      </p>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={e => {
          onArchivos(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
    </button>
  )
}
