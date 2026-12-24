import type PptxGenJS from 'pptxgenjs'
import { construirDiapositivas } from '@/lib/corte-balance/modelo/construir'
import type { DatosExportCorteBalance, ElementoModelo } from '@/lib/types'

type Pptx = PptxGenJS
type Slide = PptxGenJS.Slide

const VERTICAL = { top: 'top', middle: 'middle', bottom: 'bottom' } as const

function dibujar(pptx: Pptx, slide: Slide, e: ElementoModelo, fuente: string): void {
  if (e.tipo === 'forma') {
    const figura =
      e.figura === 'elipse' ? pptx.ShapeType.ellipse : e.radio ? pptx.ShapeType.roundRect : pptx.ShapeType.rect
    slide.addShape(figura, {
      x: e.x,
      y: e.y,
      w: e.w,
      h: e.h,
      // El radio no puede pasar de la mitad del lado más corto
      rectRadius: e.figura !== 'elipse' && e.radio ? Math.min(e.radio, e.w / 2, e.h / 2) : undefined,
      fill: { color: e.color, transparency: e.opacidad === undefined ? undefined : Math.round((1 - e.opacidad) * 100) },
    })
    return
  }
  slide.addText(
    e.tramos.map(t => ({ text: t.texto, options: { bold: t.negrita, color: t.color } })),
    {
      x: e.x,
      y: e.y,
      w: e.w,
      h: e.h,
      // Sin margen interno: las cajas del modelo ya traen su propio aire
      margin: 0,
      // Para que el corrector de PowerPoint no marque todo el texto como error
      lang: 'es-AR',
      fontFace: fuente,
      fontSize: e.tamano,
      color: e.color,
      bold: e.negrita,
      italic: e.cursiva,
      underline: e.subrayado ? { style: 'sng' } : undefined,
      charSpacing: e.espaciado,
      align: e.alineacion ?? 'left',
      valign: VERTICAL[e.vertical ?? 'middle'],
      paraSpaceAfter: e.vertical === 'top' ? 6 : undefined,
    },
  )
}

export async function generarPptx(d: DatosExportCorteBalance): Promise<Blob> {
  const { default: PptxGenJS } = await import('pptxgenjs')
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  pptx.title = `${d.borrador.opciones.titulo} - ${d.sucursalNombre}`
  pptx.company = 'Heroica'
  const fuente = d.borrador.opciones.fuente
  for (const diapositiva of construirDiapositivas(d)) {
    const slide = pptx.addSlide()
    slide.background = { color: 'FFFFFF' }
    for (const e of diapositiva.elementos) dibujar(pptx, slide, e, fuente)
  }
  return (await pptx.write({ outputType: 'blob' })) as Blob
}
