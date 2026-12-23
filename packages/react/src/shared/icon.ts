import { iconGlyph } from '../../../web/src/icons'
import type { IconName } from '../../../web/src/icons'
import { cx } from '../../../web/src/utils'
import { h } from './react'
import type { ReactElement, ReactNode } from 'react'

export interface IconProps {
  className?: string
  name: IconName
  /** Font size in px. Default 16 */
  size?: number
}

/** A Material Symbols name, or your own node (such as a logo), which is hidden from assistive tech. */
export type IconSource = IconName | ReactElement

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

function renderIcon(icon: IconSource | undefined, size?: number): ReactNode {
  if (!icon) {
    return null
  }

  if (typeof icon === 'string') {
    return h(Icon, {
      name: icon,
      size
    })
  }

  return h('span', {
    'aria-hidden': true,
    className: 'gds-icon-node'
  },
    icon
  )
}

export { Icon, renderIcon }
