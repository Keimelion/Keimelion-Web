import { create } from 'qrcode'

const QR_ERROR_CORRECTION_LEVEL = 'H'

const FINDER_SPAN = 7
const MAX_BOW_AREA_RATIO = 0.2

export interface QrModule {
  row: number
  column: number
}

export interface QrSquare extends QrModule {
  span: number
}

export interface QrLayout {
  size: number
  darkModules: readonly QrModule[]
  finders: readonly QrSquare[]
  bowArea: QrSquare
}

export function buildQrLayout(value: string): QrLayout {
  const { modules } = create(value, { errorCorrectionLevel: QR_ERROR_CORRECTION_LEVEL })
  const size = modules.size
  const finders = buildFinders(size)
  const bowArea = buildBowArea(size)
  const darkModules = Array.from({ length: size * size }, (_module, index) => ({
    row: Math.floor(index / size),
    column: index % size,
  })).filter(
    (module) =>
      modules.get(module.row, module.column) &&
      !isInSquare(module, bowArea) &&
      !finders.some((finder) => isInSquare(module, finder)),
  )
  return { size, darkModules, finders, bowArea }
}

function buildFinders(size: number): QrSquare[] {
  const farEdge = size - FINDER_SPAN
  return [
    { row: 0, column: 0, span: FINDER_SPAN },
    { row: 0, column: farEdge, span: FINDER_SPAN },
    { row: farEdge, column: 0, span: FINDER_SPAN },
  ]
}

function buildBowArea(size: number): QrSquare {
  const maxSpan = Math.floor(size * MAX_BOW_AREA_RATIO)
  const span = (size - maxSpan) % 2 === 0 ? maxSpan : maxSpan - 1
  const start = (size - span) / 2
  return { row: start, column: start, span }
}

function isInSquare(module: QrModule, square: QrSquare): boolean {
  return (
    module.row >= square.row &&
    module.row < square.row + square.span &&
    module.column >= square.column &&
    module.column < square.column + square.span
  )
}
