import type { GridStrings } from '../../../../web/src/i18n'
import type { MaskDefinition } from '../../../../web/src/masks'
import type { ShortcutCatalog } from '../../../../web/src/shortcuts'
import { ConfirmHost } from '../Confirm/Confirm'
import { Toaster } from '../Toast/Toast'
import { MasksCtx } from '../../shared/brazil'
import { HostCtx, useActiveHost } from '../../shared/host'
import { StringsCtx } from '../../shared/i18n'
import { React, h } from '../../shared/react'
import { ShortcutsCtx } from '../../shared/shortcuts'
import type { ReactElement, ReactNode } from 'react'

export interface GridProviderProps {
  children?: ReactNode
  /**
   * BCP 47 tag used by date, number and chart components that have no locale prop of their own,
   * e.g. 'pt-BR'.
   */
  locale?: string
  /**
   * Masks registered for every `Input.Mask` below, by name. Build them with `defineMasks`.
   * A nested provider adds to its parent's.
   */
  masks?: Record<string, MaskDefinition>
  /**
   * The shortcuts of the app, built with `defineShortcuts`, for `useShortcuts` below. A nested provider adds to
   * its parent's.
   */
  shortcuts?: ShortcutCatalog
  /**
   * Overrides for built-in texts. Missing keys fall back to English.
   * Use `Grid.strings.ptBR` for Brazilian Portuguese.
   */
  strings?: Partial<GridStrings>
}

function FeedbackHost(): ReactElement | null {
  const isActive = useActiveHost()

  if (!isActive) {
    return null
  }

  return h(React.Fragment, null,
    h(ConfirmHost),
    h(Toaster)
  )
}

function GridProvider(props: GridProviderProps): ReactElement {
  const {
    children,
    locale,
    masks,
    shortcuts,
    strings
  } = props
  const parentMasks = React.useContext(MasksCtx)
  const hasOuterHost = React.useContext(HostCtx)
  const parentShortcuts = React.useContext(ShortcutsCtx)
  const stringsValue = React.useMemo(() => {
    return {
      locale,
      strings: strings || null
    }
  }, [strings, locale])
  const masksValue = React.useMemo(() => {
    if (masks) {
      return {
        ...parentMasks,
        ...masks
      }
    }

    return parentMasks
  }, [masks, parentMasks])

  const shortcutsValue = React.useMemo(() => {
    if (shortcuts) {
      return {
        ...parentShortcuts,
        ...shortcuts
      }
    }

    return parentShortcuts
  }, [shortcuts, parentShortcuts])

  return h(MasksCtx.Provider, { value: masksValue },
    h(StringsCtx.Provider, { value: stringsValue },
      h(ShortcutsCtx.Provider, { value: shortcutsValue },
        h(HostCtx.Provider, { value: true }, children),
        !hasOuterHost && h(FeedbackHost)
      )
    )
  )
}

export { GridProvider }
