import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { useT } from '../../shared/i18n'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type { ReactElement, RefObject } from 'react'

export interface AppBarAction {
  icon: IconName
  label: string
  onClick?: () => void
}

export interface AppBarProps {
  actions?: AppBarAction[]
  backLabel?: string
  className?: string
  large?: boolean
  scrollRef?: RefObject<HTMLElement>
  title: string
  onBack?: () => void
}

function AppBar(props: AppBarProps): ReactElement {
  const {
    actions: actionsProp,
    backLabel,
    className,
    large,
    scrollRef,
    title,
    onBack
  } = props
  const t = useT()
  const [isCollapsed, setCollapsed] = useState(false)
  const barRef = useRef<HTMLElement>(null)
  const largeRef = useRef<HTMLDivElement>(null)
  const actions = (actionsProp || []).slice(0, 2)
  const isLarge = Boolean(large)

  useEffect(() => {
    if (!isLarge) {
      setCollapsed(false)

      return
    }

    const target: EventTarget = scrollRef?.current || window

    function update(): void {
      const largeElement = largeRef.current
      const barElement = barRef.current

      if (!largeElement || !barElement) {
        return
      }

      const titleElement = largeElement.querySelector('.gds-mob-large-title')

      if (!titleElement) {
        return
      }

      const titleBottom = titleElement.getBoundingClientRect().bottom
      const barBottom = barElement.getBoundingClientRect().bottom

      setCollapsed(titleBottom <= barBottom)
    }

    update()
    target.addEventListener('scroll', update, { passive: true })

    return () => {
      target.removeEventListener('scroll', update)
    }
  }, [isLarge, scrollRef])

  function renderTitle(): ReactElement {
    if (isLarge) {
      return h('span', {
        'aria-hidden': true,
        className: 'gds-mob-appbar-title'
      },
        title
      )
    }

    return h('h1', { className: 'gds-mob-appbar-title' },
      title
    )
  }

  function renderAction(action: AppBarAction, index: number): ReactElement {
    return h(IconButton, {
      key: index,
      'aria-label': action.label,
      className: 'gds-mob-act',
      icon: action.icon,
      variant: 'ghost',
      onClick: action.onClick
    })
  }

  return h(React.Fragment, null,
    h('header', {
      ref: barRef,
      className: cx(
        'gds-mob-appbar',
        isLarge && 'has-large',
        isCollapsed && 'is-collapsed',
        className
      )
    },
      h('div', { className: 'gds-mob-appbar-row' },
        onBack && h(IconButton, {
          'aria-label': backLabel || t('mobile.back', 'Back'),
          className: 'gds-mob-act gds-mob-back',
          icon: 'arrow_back',
          variant: 'ghost',
          onClick: onBack
        }),
        renderTitle(),
        h('div', { className: 'gds-mob-appbar-actions' },
          actions.map(renderAction)
        )
      )
    ),
    isLarge && h('div', {
      ref: largeRef,
      className: 'gds-mob-large'
    },
      h('h1', { className: 'gds-mob-large-title' },
        title
      )
    )
  )
}

export { AppBar }
