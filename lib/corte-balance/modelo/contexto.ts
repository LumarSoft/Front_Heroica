import { COLOR_OTROS, colorDeSerie, crearTema, type Tema } from '@/lib/corte-balance/modelo/primitivas'
import type { DatosExportCorteBalance } from '@/lib/types'

/** Lo que comparten todas las diapositivas: tema, datos del mes y el color de cada sección. */
export interface ContextoModelo {
  tema: Tema
  d: DatosExportCorteBalance
  moneda: 'ARS' | 'USD'
  /** Color de una sección de egresos: fijo según su lugar en la plantilla, igual en todo el informe. */
  colorSeccion: (id: string) => string
}

export function crearContextoModelo(d: DatosExportCorteBalance): ContextoModelo {
  const orden = new Map(d.resultado.secciones.map((s, i) => [s.id, i]))
  return {
    tema: crearTema(d.borrador.opciones.colorPrincipal, d.borrador.opciones.fuente),
    d,
    moneda: d.moneda,
    colorSeccion: id => {
      const i = orden.get(id)
      return i === undefined ? COLOR_OTROS : colorDeSerie(i)
    },
  }
}
