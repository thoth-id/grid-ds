import { STR_EN, gridFmt } from '../../core/lib/i18n'
import type { GridStringsInput, Translate } from '../../core/lib/i18n'
import { React } from './react'

interface StringsValue {
  locale: string | undefined
  strings: GridStringsInput | null
}

const StringsCtx = React.createContext<StringsValue>({
  locale: undefined,
  strings: null
})

// t(key, vars) or t(key, fallback).
// Order: provider strings, then the fallback, then the English default.
// With vars.n === 1 the key + '.one' string is used when the same dictionary has it.
function useT(): Translate {
  const { strings }: { strings: Record<string, string | undefined> | null } =
    React.useContext(StringsCtx)
  const english: Record<string, string | undefined> = STR_EN

  const translate: Translate = (key, arg) => {
    const hasOwn = !!strings && strings[key] != null
    const source = hasOwn && strings ? strings : english
    let text = source[key]

    if (!hasOwn && typeof arg === 'string') {
      text = arg
    }

    if (text == null) {
      return key
    }

    if (!arg || typeof arg !== 'object') {
      return text
    }

    const one = source[key + '.one']

    if (arg.n === 1 && one != null) {
      text = one
    }

    return gridFmt(text, arg)
  }

  return translate
}

// The locale prop of a component wins, then the provider's locale.
function useLocale(prop?: string): string | undefined {
  const { locale } = React.useContext(StringsCtx)

  return prop || locale
}

export { StringsCtx, useLocale, useT }
