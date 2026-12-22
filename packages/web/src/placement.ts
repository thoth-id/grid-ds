export type PlacementSide = 'bottom' | 'left' | 'right' | 'top'

export interface PlacementBox {
  bottom: number
  left: number
  right: number
  top: number
}

export interface PlacementInput {
  /** The element the panel hangs from. */
  anchor: PlacementBox
  /** Opens on the opposite side when the panel does not fit on its own. */
  flip: boolean
  /** The panel where CSS put it, with no shift applied. */
  panel: PlacementBox
  /** The side CSS puts the panel on. */
  side: PlacementSide
  viewport: PlacementBox
}

export interface Placement {
  /** The side the panel ended on. */
  side: PlacementSide
  /** Shifts to add to the panel, in px. */
  x: number
  y: number
}

const PLACEMENT_EDGE = 8
const PLACEMENT_TOLERANCE = 0.5

const OPPOSITE: Record<PlacementSide, PlacementSide> = {
  bottom: 'top',
  left: 'right',
  right: 'left',
  top: 'bottom'
}

function getSpan(box: PlacementBox, isHorizontal: boolean): [number, number] {
  return isHorizontal ? [box.left, box.right] : [box.top, box.bottom]
}

// How far a span moves to sit inside the viewport span.
function getCrossShift(panel: [number, number], viewport: [number, number]): number {
  const min = viewport[0] + PLACEMENT_EDGE
  const max = viewport[1] - PLACEMENT_EDGE

  if (panel[1] > max) {
    return Math.min(0, Math.max(max - panel[1], min - panel[0]))
  }

  return panel[0] < min ? min - panel[0] : 0
}

/**
 * Where a panel that CSS put on one side of its anchor goes so it stays in the viewport: it flips to
 * the opposite side when it does not fit and the other side has more room, then shifts along the
 * other axis. A panel that fits is not moved.
 */
export function placePanel(input: PlacementInput): Placement {
  const { anchor, flip, panel, side, viewport } = input
  const isHorizontal = side === 'left' || side === 'right'
  const isAfter = side === 'bottom' || side === 'right'
  const [panelStart, panelEnd] = getSpan(panel, isHorizontal)
  const [anchorStart, anchorEnd] = getSpan(anchor, isHorizontal)
  const [viewStart, viewEnd] = getSpan(viewport, isHorizontal)
  const size = panelEnd - panelStart
  const gap = isAfter ? panelStart - anchorEnd : anchorStart - panelEnd
  const roomAfter = viewEnd - PLACEMENT_EDGE - anchorEnd - gap
  const roomBefore = anchorStart - gap - viewStart - PLACEMENT_EDGE
  const room = isAfter ? roomAfter : roomBefore
  const other = isAfter ? roomBefore : roomAfter
  const shouldFlip = flip && size > room + PLACEMENT_TOLERANCE && (size <= other || other > room)
  let main = 0

  if (shouldFlip) {
    main = isAfter ? anchorStart - gap - size - panelStart : anchorEnd + gap - panelStart
  }

  const cross = getCrossShift(getSpan(panel, !isHorizontal), getSpan(viewport, !isHorizontal))

  return {
    side: shouldFlip ? OPPOSITE[side] : side,
    x: isHorizontal ? main : cross,
    y: isHorizontal ? cross : main
  }
}

export interface PointPlacementInput {
  /** The panel with its top left corner on the point, with no shift applied. */
  panel: PlacementBox
  point: { x: number, y: number }
  viewport: PlacementBox
}

// Opens after the point; when that does not fit, before it if that fits; else shifts inside the viewport.
function getPointShift(panel: [number, number], point: number, viewport: [number, number]): [number, boolean] {
  const size = panel[1] - panel[0]

  if (panel[1] <= viewport[1] - PLACEMENT_EDGE + PLACEMENT_TOLERANCE) {
    return [getCrossShift(panel, viewport), false]
  }

  if (point - size >= viewport[0] + PLACEMENT_EDGE - PLACEMENT_TOLERANCE) {
    return [point - size - panel[0], true]
  }

  return [getCrossShift(panel, viewport), false]
}

/**
 * Where a panel that opens at a point goes, like a native context menu: right and down from the point,
 * to the left of it and above it when it does not fit, and shifted only when neither side fits.
 */
export function placePanelAtPoint(input: PointPlacementInput): Placement {
  const { panel, point, viewport } = input
  const [x] = getPointShift([panel.left, panel.right], point.x, [viewport.left, viewport.right])
  const [y, isAbove] = getPointShift([panel.top, panel.bottom], point.y, [viewport.top, viewport.bottom])

  return { side: isAbove ? 'top' : 'bottom', x, y }
}
