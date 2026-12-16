import { iconGlyph } from '../../../core/src/icons'
import type { IconName } from '../../../core/src/icons'
import { cx } from '../../../core/src/utils'
import { h } from './react'
import type { ReactElement } from 'react'

export interface IconProps {
  className?: string
  name: IconName
  /** Font size in px. Default 16 */
  size?: number
}

/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
function Icon(props: IconProps): ReactElement {
  const {
    className,
    name,
    size
  } = props
  const glyph = iconGlyph(name)

  return h('span', {
    'aria-hidden': true,
    className: cx('gds-icon', className),
    style: size ? { fontSize: size } : undefined
  },
    glyph
  )
}

export { Icon }
