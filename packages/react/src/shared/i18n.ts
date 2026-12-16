import { STR_EN, gridFmt } from '../../../core/src/i18n'
import type { FormatVars, GridStringKey, GridStringsInput, Translate } from '../../../core/src/i18n'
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
  const {
    strings
  } = React.useContext(StringsCtx)
  const provided: Record<string, string | undefined> | null = strings
  const english: Record<string, string | undefined> = STR_EN

  function translate(key: GridStringKey, arg?: FormatVars | string): string {
    const providedText = provided?.[key]
    const hasOwn = providedText !== null && providedText !== undefined
    let source = english

    if (provided && hasOwn) {
      source = provided
    }

    let text = source[key]

    if (!hasOwn && typeof arg === 'string') {
      text = arg
    }

    const resolved = text ?? null

    if (resolved === null) {
      return key
    }

    const isEmptyArg = !arg
    const isFallback = typeof arg !== 'object'

    if (isEmptyArg || isFallback) {
      return resolved
    }

    const one = source[key + '.one']
    const isSingular = arg.n === 1
    const hasOne = one !== null && one !== undefined

    if (isSingular && hasOne) {
      return gridFmt(one, arg)
    }

    return gridFmt(resolved, arg)
  }

  return translate
}

// The locale prop of a component wins, then the provider's locale.
function useLocale(prop?: string): string | undefined {
  const {
    locale
  } = React.useContext(StringsCtx)

  return prop || locale
}

export { StringsCtx, useLocale, useT }
