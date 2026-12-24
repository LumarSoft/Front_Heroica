import { resolverFila } from '@/lib/corte-balance/formulas'
import { insignia, panel } from '@/lib/corte-balance/modelo/componentes'
import { barraProporcion, columnas, filasBarras, leyenda } from '@/lib/corte-balance/modelo/graficos'
import {
  ajustar,
  altoDeRenglones,
  AREA,
  colorDeSerie,
  COLOR_TEXTO,
  forma,
  LINEA,
  marco,
  parte,
  renglones,
  SEP,
  tamanoFila,
  texto,
  TINTA,
} from '@/lib/corte-balance/modelo/primitivas'
import { diapositivaVacia, formatearValor } from '@/lib/corte-balance/valores'
import type {
  AnexoManual,
  CajaModelo,
  ContextoValores,
  DiapositivaModelo,
  ElementoModelo,
  OpcionesCorteBalance,
  TablaReporte,
} from '@/lib/types'

/** Diapositivas de lo que se carga a mano: ingresos, recursos humanos y conclusión. */

type Moneda = 'ARS' | 'USD'

interface TablaLista {
  titulo: string
  filas: { etiqueta: string; valor: string }[]
}

/** Tablas etiqueta/valor como tarjetas, repartidas en columnas parejas que llenan el área. */
function tarjetasEtiquetaValor(color: string, tablas: TablaLista[], area: CajaModelo): ElementoModelo[] {
  const visibles = tablas.filter(t => t.filas.length > 0)
  if (visibles.length === 0) return []
  // En áreas angostas (al lado de un gráfico) va una sola columna
  const nCols = visibles.length === 1 || area.w < 7 ? 1 : visibles.length >= 5 && area.w > 9 ? 3 : 2
  const cols: TablaLista[][] = Array.from({ length: nCols }, () => [])
  const peso = (col: TablaLista[]) => col.reduce((a, t) => a + t.filas.length + (t.titulo ? 1.4 : 0.6), 0)
  for (const t of visibles) cols.reduce((min, col) => (peso(col) < peso(min) ? col : min)).push(t)

  const anchoCol = (area.w - SEP * (nCols - 1)) / nCols
  const ancho = Math.min(anchoCol, 7.6)
  const elementos: ElementoModelo[] = []
  for (const [i, col] of cols.entries()) {
    const fijo = col.reduce((a, t) => a + (t.titulo ? 0.64 : 0.26) + 0.26, 0) + SEP * (col.length - 1)
    const filas = col.reduce((a, t) => a + t.filas.length, 0)
    const altoFila = Math.max(0.26, Math.min(0.72, (area.h - fijo) / Math.max(filas, 1)))
    const tamano = altoFila >= 0.62 ? 15 : tamanoFila(altoFila)
    const x = area.x + i * (anchoCol + SEP) + (anchoCol - ancho) / 2
    let y = area.y
    for (const t of col) {
      const p = panel(
        { x, y, w: ancho, h: (t.titulo ? 0.64 : 0.26) + 0.26 + t.filas.length * altoFila },
        t.titulo,
        color,
      )
      elementos.push(...p.elementos)
      t.filas.forEach((f, j) => {
        const yFila = p.dentro.y + j * altoFila
        if (j > 0) elementos.push(forma({ x: p.dentro.x, y: yFila, w: p.dentro.w, h: 0.01 }, LINEA))
        elementos.push(
          texto({ x: p.dentro.x, y: yFila, w: p.dentro.w * 0.56, h: altoFila }, f.etiqueta, {
            tamano: ajustar(f.etiqueta, p.dentro.w * 0.56, tamano, 8.5),
            color: COLOR_TEXTO,
          }),
          texto({ x: p.dentro.x + p.dentro.w * 0.56, y: yFila, w: p.dentro.w * 0.44, h: altoFila }, f.valor, {
            tamano: ajustar(f.valor, p.dentro.w * 0.44, tamano + 1, 8.5),
            negrita: true,
            color: TINTA,
            alineacion: 'right',
          }),
        )
      })
      y += (t.titulo ? 0.64 : 0.26) + 0.26 + t.filas.length * altoFila + SEP
    }
  }
  return elementos
}

/** Gráfico de una tabla (barras, proporción o columnas) si tiene al menos un valor. */
function graficoDeTabla(t: TablaReporte, ctx: ContextoValores, color: string, moneda: Moneda, caja: CajaModelo) {
  if (!t.grafico || t.grafico === 'ninguno') return null
  const numericas = t.filas.filter(f => f.formato !== 'texto')
  const datos = numericas.map((f, i) => ({
    nombre: f.etiqueta,
    valor: Math.max(0, resolverFila(f, ctx).numero ?? 0),
    texto: formatearValor(resolverFila(f, ctx), f.formato, moneda, 'cero'),
    color: colorDeSerie(i),
  }))
  if (!datos.some(x => x.valor > 0)) return null
  const p = panel(caja, t.titulo || 'Gráfico', color)
  if (t.grafico === 'torta') {
    const total = datos.reduce((a, x) => a + x.valor, 0)
    return [
      ...p.elementos,
      ...barraProporcion({ ...p.dentro, h: 0.44 }, datos),
      ...leyenda(
        { ...p.dentro, y: p.dentro.y + 0.66, h: p.dentro.h - 0.66 },
        datos.map(x => ({ nombre: x.nombre, color: x.color, texto: x.texto, secundario: parte(x.valor, total) })),
        0.5,
      ),
    ]
  }
  if (t.grafico === 'barras') {
    return [
      ...p.elementos,
      ...filasBarras(
        p.dentro,
        datos.map(x => ({ ...x, color })),
        { anchoNombre: p.dentro.w * 0.34, anchoTexto: 1.6, color },
      ),
    ]
  }
  const formatos = new Map(numericas.map(f => [f.etiqueta, f.formato]))
  return [
    ...p.elementos,
    ...columnas(
      p.dentro,
      datos.map(x => x.nombre),
      [{ color, valores: datos.map(x => x.valor) }],
      {
        moneda,
        formatear:
          formatos.get(datos[0].nombre) === 'moneda'
            ? undefined
            : n => n.toLocaleString('es-AR', { maximumFractionDigits: 1 }),
      },
    ),
  ]
}

/** Texto libre: cada párrafo en su tarjeta, numerados si hay más de uno. */
function bloquesDeTexto(color: string, contenido: string, area: CajaModelo): ElementoModelo[] {
  const parrafos = contenido
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .slice(0, 6)
  if (parrafos.length === 0) return []
  const numerar = parrafos.length > 1
  const ancho = area.w - 0.52 - (numerar ? 0.75 : 0)
  const libre = area.h - SEP * (parrafos.length - 1) - parrafos.length * 0.52
  const altoCon = (t: number) => parrafos.reduce((a, p) => a + altoDeRenglones(renglones(p, ancho, t), t), 0)
  const tamano = [20, 18, 16, 15, 14, 13, 12, 11, 10].find(t => altoCon(t) <= libre) ?? 9
  const elementos: ElementoModelo[] = []
  let y = area.y
  parrafos.forEach((parrafo, i) => {
    const h = altoDeRenglones(renglones(parrafo, ancho, tamano), tamano) + 0.52
    elementos.push(forma({ x: area.x, y, w: area.w, h }, 'FFFFFF', 0.14))
    if (numerar) elementos.push(...insignia(area.x + 0.26 + 0.24, y + h / 2, 0.24, color, String(i + 1)))
    elementos.push(
      texto({ x: area.x + 0.26 + (numerar ? 0.75 : 0), y: y + 0.26, w: ancho, h: h - 0.52 }, parrafo, {
        tamano,
        color: COLOR_TEXTO,
        vertical: 'top',
      }),
    )
    y += h + SEP
  })
  return elementos
}

export function diapositivasAnexo(
  color: string,
  anexo: AnexoManual,
  ctx: ContextoValores,
  opciones: OpcionesCorteBalance,
  moneda: Moneda,
): DiapositivaModelo[] {
  return anexo.diapositivas
    .filter(d => d.incluir && (opciones.incluirVacias || !diapositivaVacia(d, ctx)))
    .map(d => {
      const base = { id: d.id, nombre: `${anexo.titulo} · ${d.subtitulo}`, franja: color }
      const elementos: ElementoModelo[] = marco(color, anexo.titulo, d.subtitulo)
      const tablas = d.tablas.map(t => ({
        titulo: t.titulo,
        filas: t.filas.map(f => ({
          etiqueta: f.etiqueta,
          valor: formatearValor(resolverFila(f, ctx), f.formato, moneda, opciones.mostrarVacios),
        })),
      }))
      const textoLibre = d.texto.trim()
      let area: CajaModelo = { ...AREA }

      if (tablas.length === 0) return { ...base, elementos: [...elementos, ...bloquesDeTexto(color, textoLibre, area)] }
      if (textoLibre) {
        const h = Math.min(1.5, altoDeRenglones(renglones(textoLibre, AREA.w - 0.52, 13), 13) + 0.52)
        elementos.push(...bloquesDeTexto(color, textoLibre.replace(/\n\s*\n/g, '\n'), { ...AREA, h }))
        area = { ...AREA, y: AREA.y + h + SEP, h: AREA.h - h - SEP }
      }

      // Con gráficos: tablas a la izquierda, gráficos apilados a la derecha
      const conGrafico = d.tablas.filter(t => t.grafico && t.grafico !== 'ninguno')
      const xGrafico = AREA.x + 6.4 + SEP
      const altoGrafico = (area.h - SEP * (Math.max(conGrafico.length, 1) - 1)) / Math.max(conGrafico.length, 1)
      const graficos = conGrafico
        .map((t, i) =>
          graficoDeTabla(t, ctx, color, moneda, {
            x: xGrafico,
            y: area.y + i * (altoGrafico + SEP),
            w: AREA.x + AREA.w - xGrafico,
            h: altoGrafico,
          }),
        )
        .filter((g): g is ElementoModelo[] => g !== null)
      const areaTablas = graficos.length ? { ...area, w: 6.4 } : area

      elementos.push(...tarjetasEtiquetaValor(color, tablas, areaTablas), ...graficos.flat())
      return { ...base, elementos }
    })
}
