import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useState } from '../../shared/react'
import type { Size } from '../../shared/types'
import type { ReactElement } from 'react'

export type AvatarSize = Size

export interface AvatarProps {
  className?: string
  name?: string
  size?: AvatarSize
  src?: string
}

function getAvatarInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

function Avatar(props: AvatarProps): ReactElement {
  const {
    className,
    name,
    size,
    src
  } = props
  const t = useT()
  const [hasFailed, setHasFailed] = useState(false)
  const initials = getAvatarInitials(name || '')
  const hasImage = src && !hasFailed

  function onError(): void {
    setHasFailed(true)
  }

  let content: ReactElement | string = initials || h(Icon, { name: 'user' })

  if (hasImage) {
    content = h('img', {
      alt: '',
      src,
      onError
    })
  }

  return h('span', {
    'aria-label': name || t('avatar.label'),
    className: cx('gds-avatar', 'gds-avatar--' + (size || 'md'), className),
    role: 'img'
  },
    content
  )
}

export { Avatar }
