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
