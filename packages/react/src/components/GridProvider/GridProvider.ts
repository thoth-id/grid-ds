import type { GridStrings } from '../../../../core/src/i18n'
import type { MaskDefinition } from '../../../../core/src/masks'
import { MasksCtx } from '../../shared/brazil'
import { StringsCtx } from '../../shared/i18n'
import { React, h } from '../../shared/react'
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
  /** Overrides for built-in texts. Missing keys fall back to English. Use Grid.strings.ptBR for Brazilian Portuguese. */
  strings?: Partial<GridStrings>
}

function GridProvider(props: GridProviderProps): ReactElement {
  const {
    children,
    locale,
    masks,
    strings
  } = props
  const parentMasks = React.useContext(MasksCtx)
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

  return h(MasksCtx.Provider, { value: masksValue },
    h(StringsCtx.Provider, { value: stringsValue },
      children
    )
  )
}

export { GridProvider }
