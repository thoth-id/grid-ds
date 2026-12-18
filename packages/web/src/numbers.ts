export interface NumberSeps {
  dec: string
  group: string
}

export function numberDecimals(value: number | string): number {
  const match = String(value).match(/(?:\.(\d+))?(?:e-(\d+))?$/)

  if (!match) {
    return 0
  }

  const decimals = match[1] ? match[1].length : 0
  const exponent = match[2] ? +match[2] : 0

  return decimals + exponent
}

export function numberSeps(locale?: string): NumberSeps {
  const separators: NumberSeps = {
    dec: '.',
    group: ','
  }

  for (const part of new Intl.NumberFormat(locale).formatToParts(1000000.1)) {
    if (part.type === 'decimal') {
      separators.dec = part.value
    } else if (part.type === 'group') {
      separators.group = part.value
    }
  }

  return separators
}

export function numberParse(text: string, separators: NumberSeps): number | null {
  let normalized = text.replace(/[\s  ]/g, '')

  if (!normalized) {
    return null
  }

  if (normalized.indexOf(separators.dec) >= 0) {
    normalized = normalized.split(separators.group).join('').replace(separators.dec, '.')
  } else if (separators.group === '.') {
    if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(normalized)) {
      normalized = normalized.split('.').join('')
    }
  } else {
    normalized = normalized.split(separators.group).join('')
  }

  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalized) ? Number(normalized) : NaN
}
