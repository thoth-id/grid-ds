export interface PanelLimits {
  max: number
  min: number
}

function getMobileSnap(snap: string | number, height: number, auto: number): number {
  if (snap === 'auto') {
    return auto
  }

  if (typeof snap === 'number') {
    return snap
  }

  if (/%$/.test(snap)) {
    return height * parseFloat(snap) / 100
  }

  return parseFloat(snap)
}

export function mobileSnapPx(snap: string | number, height: number, auto: number): number {
  const px = getMobileSnap(snap, height, auto)

  return Math.max(0, Math.min(height, px))
}

export function resizableInit(
  panels: { props: { defaultSize?: number | null } }[],
  given?: (number | null | undefined)[] | null
): number[] {
  const sizes: (number | null)[] = []
  let free = 0
  let fixed = 0

  for (const [index, panel] of panels.entries()) {
    const size = given && given[index] != null ? given[index] : panel.props.defaultSize

    if (size == null) {
      free++
    } else {
      fixed += size
    }

    sizes.push(size ?? null)
  }

  const each = free ? Math.max(0, 100 - fixed) / free : 0
  const filled = sizes.map((size) => size ?? each)
  const sum = filled.reduce((total, size) => total + size, 0) || 1

  return filled.map((size) => size * 100 / sum)
}

export function resizableRange(base: number[], limits: PanelLimits[], index: number): { lo: number; hi: number } {
  const sum = base[index] + base[index + 1]
  const lo = Math.max(limits[index].min, sum - limits[index + 1].max)
  const hi = Math.min(limits[index].max, sum - limits[index + 1].min)

  if (hi < lo) {
    return {
      hi: base[index],
      lo: base[index]
    }
  }

  return {
    hi,
    lo
  }
}

export function resizableSplit(base: number[], limits: PanelLimits[], index: number, want: number): number[] {
  const range = resizableRange(base, limits, index)
  const sum = base[index] + base[index + 1]
  const size = Math.max(range.lo, Math.min(range.hi, want))
  const next = base.slice()

  next[index] = size
  next[index + 1] = sum - size

  return next
}
