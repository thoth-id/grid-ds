import type { IconName } from '../../../core/lib/icons'
import { cx } from '../../../core/lib/utils'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface IconButtonProps
  extends Omit<ButtonProps, 'icon' | 'loading'> {
  'aria-label': string
  icon: IconName
}

function IconButton(props: IconButtonProps): ReactElement {
  const {
    className,
    icon,
    ...rest
  } = props

  return h(Button, {
    ...rest,
    className: cx('gds-btn--icon', className)
  },
    h(Icon, { name: icon })
  )
}

export { IconButton }
