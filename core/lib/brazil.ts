export type BrMask = string | ((raw: string) => string)

export type BrTokens = Record<string, RegExp>

export const BR_TOKENS: BrTokens = {
  '*': /[0-9A-Za-z]/,
  '0': /[0-9]/,
  'A': /[A-Za-z]/
}

const BR_CPF_MASK = '000.000.000-00'

const BR_CNPJ_MASK = '**.***.***/****-00'

const BR_CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

const BR_CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

const BR_CEP_MASK = '00000-000'

export function brToken(tokens: BrTokens | undefined, char: string): RegExp | undefined {
  if (tokens && Object.prototype.hasOwnProperty.call(tokens, char)) {
    return tokens[char]
  }

  return BR_TOKENS[char]
}

export function brIsSlot(char: string, tokens?: BrTokens): boolean {
  return Boolean(brToken(tokens, char))
}

function brAccepts(slot: string, char: string, tokens?: BrTokens): boolean {
  return Boolean(brToken(tokens, slot)?.test(char))
}

export function brResolve(mask: BrMask, text: string): string {
  if (typeof mask === 'function') {
    return mask(text)
  }

  return mask
}

export function brSlots(mask: string, tokens?: BrTokens): string[] {
  return mask.split('').filter((char) => brIsSlot(char, tokens))
}

// Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
function brCleanWith(
  mask: string,
  text: string,
  isUpper?: boolean,
  tokens?: BrTokens
): string {
  const slots = brSlots(mask, tokens)
  let raw = ''

  for (const char of text.split('')) {
    const isAccepted = raw.length < slots.length && brAccepts(slots[raw.length], char, tokens)

    if (isAccepted) {
      raw += isUpper ? char.toUpperCase() : char
    }
  }

  return raw
}

export function brClean(
  mask: BrMask,
  text: string,
  isUpper?: boolean,
  tokens?: BrTokens
): string {
  const resolved = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''))
  const raw = brCleanWith(resolved, text, isUpper, tokens)
  const next = brResolve(mask, raw)

  if (next === resolved) {
    return raw
  }

  return brCleanWith(next, text, isUpper, tokens)
}

// A separator is written only when a character follows it, so "123" stays "123" and not "123.".
export function brFormat(
  mask: BrMask,
  text: string,
  isUpper?: boolean,
  tokens?: BrTokens
): string {
  const raw = brClean(mask, text, isUpper, tokens)
  const resolved = brResolve(mask, raw)
  let formatted = ''
  let used = 0

  for (let i = 0; i < resolved.length && used < raw.length; i++) {
    const char = resolved.charAt(i)

    if (brIsSlot(char, tokens)) {
      formatted += raw.charAt(used++)
    } else {
      formatted += char
    }
  }

  return formatted
}

export function brDigits(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '')
}

export function isCpf(value: unknown): boolean {
  const digits = brDigits(value)

  const hasWrongLength = digits.length !== 11
  const isRepeated = /^(\d)\1+$/.test(digits)

  if (hasWrongLength || isRepeated) {
    return false
  }

  for (let length = 9; length < 11; length++) {
    let sum = 0

    for (let i = 0; i < length; i++) {
      sum += +digits.charAt(i) * (length + 1 - i)
    }

    if ((sum * 10) % 11 % 10 !== +digits.charAt(length)) {
      return false
    }
  }

  return true
}

export function formatCpf(value: unknown): string {
  return brFormat(BR_CPF_MASK, String(value ?? ''))
}

function getBrCNPJCheckDigit(chars: string, weights: number[]): number {
  let sum = 0

  for (let i = 0; i < weights.length; i++) {
    sum += (chars.charCodeAt(i) - 48) * weights[i]
  }

  const remainder = sum % 11

  return remainder < 2 ? 0 : 11 - remainder
}

// Digits and letters, so it accepts the numeric CNPJ and the alphanumeric one (letters count as ASCII code - 48).
export function isCnpj(value: unknown): boolean {
  const chars = String(value ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '')
  const isShapeValid = /^[0-9A-Z]{12}[0-9]{2}$/.test(chars)
  const isRepeated = /^(.)\1+$/.test(chars)

  if (!isShapeValid || isRepeated) {
    return false
  }

  const isFirstValid = getBrCNPJCheckDigit(chars, BR_CNPJ_W1) === +chars.charAt(12)
  const isSecondValid = getBrCNPJCheckDigit(chars, BR_CNPJ_W2) === +chars.charAt(13)

  return isFirstValid && isSecondValid
}

export function formatCnpj(value: unknown): string {
  return brFormat(BR_CNPJ_MASK, String(value ?? ''), true)
}

export function formatCep(value: unknown): string {
  return brFormat(BR_CEP_MASK, String(value ?? ''))
}

export function brPhoneMask(raw: string): string {
  if (raw.length > 10) {
    return '(00) 00000-0000'
  }

  return '(00) 0000-0000'
}

// Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
export function brPhoneStrip(text: unknown, isPaste?: boolean): string {
  const source = String(text ?? '')
  const digits = brDigits(source)
  const hasPlus = /^\s*\+\s*55/.test(source)
  const hasLongDigits = digits.length > 11
  const hasCountryCode = digits.slice(0, 2) === '55'
  const isPasted = Boolean(isPaste) && hasLongDigits && hasCountryCode

  if (hasPlus || isPasted) {
    return digits.slice(2)
  }

  return source
}

export function formatPhone(value: unknown): string {
  const stripped = brPhoneStrip(value, true)

  return brFormat(brPhoneMask, stripped)
}
