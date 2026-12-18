export interface Hsv {
  h: number
  s: number
  v: number
}

export const COLOR_HEX = /^#[0-9a-f]{6}$/i

export const COLOR_PRESETS: string[] = [
  '#111111',
  '#5e5e5e',
  '#c62828',
  '#9a4a00',
  '#157030',
  '#1f5fbf',
  '#6b3fa0',
  '#ffffff'
]

function getColorChannel(color: Hsv, offset: number): number {
  const sector = (offset + color.h / 60) % 6

  return color.v - color.v * color.s * Math.max(0, Math.min(sector, 4 - sector, 1))
}

export function colorHsv(hex: string): Hsv {
  const number = parseInt(hex.slice(1), 16)
  const red = (number >> 16 & 255) / 255
  const green = (number >> 8 & 255) / 255
  const blue = (number & 255) / 255
  const max = Math.max(red, green, blue)
  const delta = max - Math.min(red, green, blue)
  let hue = 0

  if (delta) {
    if (max === red) {
      hue = ((green - blue) / delta) % 6
    } else if (max === green) {
      hue = (blue - red) / delta + 2
    } else {
      hue = (red - green) / delta + 4
    }

    hue *= 60

    if (hue < 0) {
      hue += 360
    }
  }

  return {
    h: hue,
    s: max ? delta / max : 0,
    v: max
  }
}

export function colorHex(color: Hsv): string {
  const channels = [
    getColorChannel(color, 5),
    getColorChannel(color, 3),
    getColorChannel(color, 1)
  ]
  let hex = '#'

  for (const channel of channels) {
    const part = Math.round(channel * 255).toString(16)

    hex += part.length < 2 ? '0' + part : part
  }

  return hex
}

// Lowercase #rrggbb from #rgb or #rrggbb, or the fallback when the text is not a colour.
export function colorNorm(value: unknown, fallback: string): string {
  let text = typeof value === 'string' ? value.trim().toLowerCase() : ''

  if (/^#[0-9a-f]{3}$/.test(text)) {
    text = '#' + text.charAt(1) + text.charAt(1) + text.charAt(2) + text.charAt(2) + text.charAt(3) + text.charAt(3)
  }

  return COLOR_HEX.test(text) ? text : fallback
}
