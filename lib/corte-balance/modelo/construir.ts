import { diapositivasAnexo } from '@/lib/corte-balance/modelo/anexo'
import { balanceMensual, cascada } from '@/lib/corte-balance/modelo/balance'
import { crearContextoModelo } from '@/lib/corte-balance/modelo/contexto'
import { seccionEgresos } from '@/lib/corte-balance/modelo/egresos'
import { distribucionEgresos } from '@/lib/corte-balance/modelo/egresos-distribucion'
import { comparativoEgresos, evolucionEgresos, topProveedores } from '@/lib/corte-balance/modelo/egresos-analisis'
import { cierre, indice, portada, separador } from '@/lib/corte-balance/modelo/generales'
import { indicadores } from '@/lib/corte-balance/modelo/indicadores'
import { COLOR_CONCLUSION, COLOR_EGRESOS, COLOR_INGRESOS, COLOR_RRHH, pie } from '@/lib/corte-balance/modelo/primitivas'
import { resumenEjecutivo } from '@/lib/corte-balance/modelo/resumen'
import type { DatosExportCorteBalance, DiapositivaModelo } from '@/lib/types'

const presentes = (lista: (DiapositivaModelo | null)[]) => lista.filter((d): d is DiapositivaModelo => d !== null)
/** "Egresos · Gastos Fijos" → "Gastos Fijos": el nombre corto para índice y separadores. */
const nombreCorto = (d: DiapositivaModelo) => d.nombre.split(' · ').slice(1).join(' · ') || d.nombre

/**
 * Arma todas las diapositivas del Corte de balance según las opciones. El
 * mismo modelo lo dibuja la vista previa y lo escribe el PPTX.
 */
export function construirDiapositivas(d: DatosExportCorteBalance): DiapositivaModelo[] {
  const { opciones, anexos } = d.borrador
  const c = crearContextoModelo(d)
  const { tema } = c
  const capitulos: { titulo: string; color: string; diapositivas: DiapositivaModelo[] }[] = []
  const manual = (clave: 'ingresos' | 'rrhh' | 'conclusion', color: string) =>
    diapositivasAnexo(color, anexos[clave], d.contexto, opciones, d.moneda)

  if (anexos.ingresos.incluir) {
    capitulos.push({
      titulo: anexos.ingresos.titulo,
      color: COLOR_INGRESOS,
      diapositivas: manual('ingresos', COLOR_INGRESOS),
    })
  }
  if (anexos.rrhh.incluir) {
    capitulos.push({ titulo: anexos.rrhh.titulo, color: COLOR_RRHH, diapositivas: manual('rrhh', COLOR_RRHH) })
  }
  capitulos.push({
    titulo: 'Anexo Egresos',
    color: COLOR_EGRESOS,
    diapositivas: presentes([
      // Las secciones en $0 no tienen diapositiva propia: quedan nombradas en la distribución
      ...d.secciones.filter(s => opciones.incluirVacias || s.total !== 0).map(s => seccionEgresos(c, s)),
      opciones.incluirGraficoEgresos ? distribucionEgresos(c) : null,
      opciones.incluirComparativo ? comparativoEgresos(c) : null,
      opciones.incluirEvolucion ? evolucionEgresos(c) : null,
      opciones.incluirTopProveedores ? topProveedores(c) : null,
    ]),
  })
  if (opciones.incluirBalance || opciones.incluirCascada || opciones.incluirIndicadores) {
    capitulos.push({
      titulo: 'Balance Mensual',
      color: tema.color,
      diapositivas: presentes([
        opciones.incluirBalance ? balanceMensual(c) : null,
        opciones.incluirCascada ? cascada(c) : null,
        opciones.incluirIndicadores && d.analisis.indicadores ? indicadores(c, d.analisis.indicadores) : null,
      ]),
    })
  }
  if (anexos.conclusion.incluir) {
    capitulos.push({
      titulo: anexos.conclusion.titulo,
      color: COLOR_CONCLUSION,
      diapositivas: manual('conclusion', COLOR_CONCLUSION),
    })
  }

  const conContenido = capitulos
    .filter(cap => cap.diapositivas.length > 0)
    .map(cap => ({ ...cap, contenidos: cap.diapositivas.map(nombreCorto) }))
  const resultado: DiapositivaModelo[] = []
  if (opciones.incluirPortada) resultado.push(portada(tema, opciones))
  if (opciones.incluirResumen) resultado.push(resumenEjecutivo(c))
  if (opciones.incluirIndice) resultado.push(indice(tema, conContenido))
  conContenido.forEach((cap, i) => {
    if (opciones.incluirSeparadores) resultado.push(separador(cap, i + 1, `separador-${i}`))
    resultado.push(...cap.diapositivas)
  })
  if (opciones.incluirCierre) resultado.push(cierre(tema, opciones))

  // Pie de las diapositivas de contenido: sucursal, período y número
  const leyenda = [opciones.subtitulo, opciones.titulo, opciones.periodo].filter(Boolean).join('  ·  ')
  return resultado.map((dia, i) =>
    dia.franja ? { ...dia, elementos: [...dia.elementos, ...pie(leyenda, i + 1, dia.franja)] } : dia,
  )
}
