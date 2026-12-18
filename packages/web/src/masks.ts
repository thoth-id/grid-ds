import type { Translate } from './i18n'
import { brDigits, brFormat, brIsSlot, brPhoneMask, brPhoneStrip, brResolve, isCnpj, isCpf } from './brazil'
import type { BrMask, BrTokens } from './brazil'

export interface MaskDefinition {
  /**
   * `0` digit, `A` letter, `*` letter or digit, plus the keys of `tokens`;
   * any other character is a fixed separator. A function picks the mask from the raw value.
   */
  mask: BrMask
  placeholder?: string
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string
  /** Extra tokens by character, e.g. `{ H: /[0-9a-f]/i }`. Each regex tests one typed character. */
  tokens?: BrTokens
  /** Upper-case every letter typed */
  uppercase?: boolean
  /** Returns `true`, or the message to show. Runs on blur and when the field is full. */
  validate?: (raw: string, t: Translate) => true | string
}

/** Returns the masks unchanged, typed so their names can be listed in `Register` */
export function defineMasks<T extends Record<string, MaskDefinition>>(definitions: T): T {
  return definitions
}

function getMaskPreset(name: string): MaskDefinition | null {
  if (name === 'phone') {
    return {
      mask: brPhoneMask,
      placeholder: '(00) 00000-0000',
      sanitize: brPhoneStrip,
      validate: (raw, t) => {
        const length = brDigits(raw).length

        const isValidLength = length === 10 || length === 11

        return isValidLength || t('br.phone.invalid')
      }
    }
  }

  if (name === 'cpf') {
    return {
      mask: '000.000.000-00',
      placeholder: '000.000.000-00',
      validate: (raw, t) => isCpf(raw) || t('br.cpf.invalid')
    }
  }

  if (name === 'cnpj') {
    return {
      mask: '**.***.***/****-00',
      placeholder: '00.000.000/0000-00',
      uppercase: true,
      validate: (raw, t) => isCnpj(raw) || t('br.cnpj.invalid')
    }
  }

  if (name === 'cep') {
    return {
      mask: '00000-000',
      placeholder: '00000-000',
      validate: (raw, t) => raw.length === 8 || t('br.cep.invalid')
    }
  }

  return null
}

// Registered name, then preset name, then a one-off mask string or function.
export function maskDef(mask: BrMask, registry?: Record<string, MaskDefinition> | null): MaskDefinition {
  if (typeof mask === 'function') {
    return { mask }
  }

  if (registry && Object.prototype.hasOwnProperty.call(registry, mask)) {
    return registry[mask]
  }

  return getMaskPreset(mask) || { mask }
}

// Caret index right after the n-th filled slot.
export function maskCaret(mask: BrMask, raw: string, count: number, tokens?: BrTokens): number {
  if (count <= 0) {
    return 0
  }

  const resolved = brResolve(mask, raw)
  let filled = 0

  for (let i = 0; i < resolved.length; i++) {
    if (brIsSlot(resolved.charAt(i), tokens)) {
      filled++

      if (filled === count) {
        return i + 1
      }
    }
  }

  return brFormat(mask, raw, false, tokens).length
}
