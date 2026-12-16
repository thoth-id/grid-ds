import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { h } from '../../shared/react'
import type { Size } from '../../shared/types'
import type { ReactElement } from 'react'

export type SpinnerSize = Size

export interface SpinnerProps {
  className?: string
  label?: string | null
  size?: SpinnerSize
}

function Spinner(props: SpinnerProps): ReactElement {
  const t = useT()
  const {
    className,
    label = t('spinner.loading'),
    size: sizeProp
  } = props
  const size = sizeProp || 'md'

  return h('span', {
    'aria-hidden': label ? undefined : true,
    'aria-label': label || undefined,
    className: cx('gds-spinner', 'gds-spinner--' + size, className),
    role: label ? 'status' : undefined
  },
    h('i'),
    h('i'),
    h('i'),
    h('i')
  )
}

export { Spinner }
