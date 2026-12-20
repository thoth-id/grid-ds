import {
  activeShortcuts,
  refreshShortcuts,
  registerShortcuts,
  shortcutsVersion,
  subscribeShortcuts
} from '../../../web/src/shortcuts'
import type {
  ShortcutArea,
  ShortcutCatalog,
  ShortcutInfo,
  ShortcutIssue,
  ShortcutRegistration
} from '../../../web/src/shortcuts'
import { errorOnce, isDev, warnOnce } from './dev'
import { React, useEffect, useRef } from './react'
import type { Register } from './types'

const ShortcutsCtx = React.createContext<ShortcutCatalog>({})

/** The ids of the catalog registered with `Register`, or any string when there is none. */
export type ShortcutId = Register extends { shortcuts: infer C extends ShortcutCatalog }
  ? Extract<keyof C, string>
  : string

export type ShortcutHandlers = Partial<Record<ShortcutId, (event: KeyboardEvent) => void>>

export interface UseShortcutsOptions {
  /** Turns the bindings on and off with the state of the app. Default true. */
  enabled?: boolean
  /**
   * A ref, or a list of refs, that limits the bindings to focus inside that element. Give it a `tabIndex` if it
   * holds nothing focusable. Inside a modal, every binding needs one.
   */
  within?: ShortcutArea | readonly ShortcutArea[]
}

function reportShortcutIssue(issue: ShortcutIssue, message: string): void {
  if (issue === 'duplicate') {
    errorOnce(message, message)
  } else {
    warnOnce(message, message)
  }
}

function areasOf(within: UseShortcutsOptions['within']): readonly ShortcutArea[] | undefined {
  if (!within) {
    return undefined
  }

  return 'current' in within ? [within] : within
}

function noop(): void {}

function subscribeNothing(): () => void {
  return noop
}

/**
 * Binds catalog ids to functions while the component is mounted. The catalog comes from `GridProvider`
 * (`shortcuts`); `Register` gives the ids their types.
 */
function useShortcuts(handlers: ShortcutHandlers, options: UseShortcutsOptions = {}): void {
  const catalog = React.useContext(ShortcutsCtx)
  const latest = useRef({ catalog, handlers, options })
  const table: Record<string, ((event: KeyboardEvent) => void) | undefined> = handlers
  const ids = Object.keys(table).filter((id) => typeof table[id] === 'function')
  // The bindings follow what the ids mean, not the identity of the catalog object, so an inline one is harmless.
  const signature = JSON.stringify(ids.map((id) => [id, catalog[id]]))
  const enabled = options.enabled !== false

  latest.current = { catalog, handlers, options }

  useEffect(() => {
    refreshShortcuts()
  }, [enabled])

  useEffect(() => {
    const registrations: ShortcutRegistration[] = []

    for (const id of ids) {
      const definition = latest.current.catalog[id]

      if (!definition) {
        warnOnce(`shortcut:${id}`, `useShortcuts got "${id}", which is not in the catalog given to GridProvider.`)
        continue
      }

      registrations.push({
        enabled: () => latest.current.options.enabled !== false,
        group: definition.group,
        id,
        keys: definition.keys,
        label: definition.label,
        within: () => areasOf(latest.current.options.within),
        run: (event) => {
          const table: Record<string, ((event: KeyboardEvent) => void) | undefined> = latest.current.handlers

          table[id]?.(event)
        }
      })
    }

    return registerShortcuts(registrations, isDev() ? reportShortcutIssue : undefined)
  }, [signature])
}

export interface HotkeyOptions {
  enabled?: boolean
  keys: string
  label: string
  /** Read on every key press. */
  within?: () => readonly ShortcutArea[] | undefined
  run: () => void
}

/** Registers one binding that is not in a catalog, for the `hotkey` of `CommandDialog` and `KeyboardShortcuts`. */
function useHotkey(options: HotkeyOptions): void {
  const latest = useRef(options)
  const { keys, label } = options
  const enabled = options.enabled !== false

  latest.current = options

  useEffect(() => {
    if (!keys || !enabled) {
      return noop
    }

    return registerShortcuts([{
      id: `hotkey:${keys}`,
      keys,
      label,
      within: () => latest.current.within?.(),
      run: () => {
        latest.current.run()
      }
    }], isDev() ? reportShortcutIssue : undefined)
  }, [keys, label, enabled])
}

/** The bindings that a key press would run now, live as they mount and focus moves. */
function useActiveShortcuts(enabled: boolean): ShortcutInfo[] {
  const version = React.useSyncExternalStore(enabled ? subscribeShortcuts : subscribeNothing, shortcutsVersion, () => 0)

  return React.useMemo(() => (enabled ? activeShortcuts() : []), [enabled, version])
}

export { ShortcutsCtx, useActiveShortcuts, useHotkey, useShortcuts }
