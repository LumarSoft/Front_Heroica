'use client'
import { Sparkles } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useConsumoIa } from '@/hooks/use-consumo-ia'
import { formatTokens } from '@/lib/cierres'
import { cn } from '@/lib/utils'

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/** Tokens de IA usados en el mes (lectura de cierres de caja) contra el plan. Solo superadmins. */
export function ConsumoIaBarra({ habilitado }: { habilitado: boolean }) {
  const consumo = useConsumoIa(habilitado)
  if (!consumo) return null
  const porcentaje = Math.min(100, (consumo.tokens / consumo.plan_tokens) * 100)

  return (
    <TooltipProvider delayDuration={120}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="mb-2 rounded-xl bg-white/70 px-3 py-2 ring-1 ring-[#E2EAF8] cursor-default">
            <div className="flex items-center justify-between gap-2 whitespace-nowrap text-[11px]">
              <span className="flex items-center gap-1 font-semibold text-[#002868]">
                <Sparkles className="h-3 w-3" /> Tokens IA
              </span>
              <span className="tabular-nums text-[#5A6070]">
                <span className="font-semibold text-[#1E293B]">{formatTokens(consumo.tokens)}</span> /{' '}
                {formatTokens(consumo.plan_tokens)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E8EDF8]">
              <div
                className={cn('h-full rounded-full', porcentaje >= 90 ? 'bg-amber-500' : 'bg-[#002868]')}
                // El ancho depende del consumo: Tailwind no puede expresar un porcentaje dinámico
                style={{ width: `${porcentaje}%` }}
              />
            </div>
            <p className="mt-1 whitespace-nowrap text-[10px] text-[#94A3B8] tabular-nums">
              {MESES[consumo.mes - 1]} · {consumo.lecturas} {consumo.lecturas === 1 ? 'lectura' : 'lecturas'} ·{' '}
              {Math.round(porcentaje)} % del plan
            </p>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-64">
          Tokens usados este mes para leer cierres de caja con IA, contra los {formatTokens(consumo.plan_tokens)} del
          plan mensual (alcanzan para unos {Math.round(consumo.plan_tokens / 10_600)} arqueos).
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
