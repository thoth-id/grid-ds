export interface NumberSeps {
  dec: string
  group: string
}

export function numberDecimals(value: number | string): number {
  const match = String(value).match(/(?:\.(\d+))?(?:e-(\d+))?$/)

  if (!match) {
    return 0
  }

  return (match[1] ? match[1].length : 0) + (match[2] ? +match[2] : 0)
}

export function numberSeps(locale?: string): NumberSeps {
  const seps: NumberSeps = {
    dec: '.',
    group: ','
  }

  for (const part of new Intl.NumberFormat(locale).formatToParts(1000000.1)) {
    if (part.type === 'decimal') {
      seps.dec = part.value
    } else if (part.type === 'group') {
      seps.group = part.value
    }
  }

  return seps
}

export function numberParse(text: string, seps: NumberSeps): number | null {
  let normalized = text.replace(/[\s  ]/g, '')

  if (!normalized) {
    return null
  }

  if (normalized.indexOf(seps.dec) >= 0) {
    normalized = normalized.split(seps.group).join('').replace(seps.dec, '.')
  } else if (seps.group === '.') {
    if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(normalized)) {
      normalized = normalized.split('.').join('')
    }
  } else {
    normalized = normalized.split(seps.group).join('')
  }

  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalized) ? Number(normalized) : NaN
}
