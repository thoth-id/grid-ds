import { cx } from '../../../../web/src/utils'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { renderIcon } from '../../shared/icon'
import type { IconSource } from '../../shared/icon'
import { LinkCtx, isModifiedClick, renderLink } from '../../shared/link'
import { React, h } from '../../shared/react'
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement
} from 'react'

export interface TabBarItem {
  badge?: number
  /**
   * Accessible text of the badge, such as "3 unread messages".
   * Read after the label. Without it, the count is read as is.
   */
  badgeLabel?: string
  disabled?: boolean
  href?: string
  icon: IconSource
  label: string
  value: string
  onClick?: (event: ReactMouseEvent) => void
}

export interface TabBarProps {
  className?: string
  defaultValue?: string
  fixed?: boolean
  items: TabBarItem[]
  label?: string
  value?: string
  onValueChange?: (value: string) => void
}

interface TabBarItemProps extends HTMLAttributes<HTMLElement> {
  disabled?: boolean
}

function getTabBarCount(count: number): string {
  if (count > 99) {
    return '99+'
  }

  return String(count)
}

function getTabBarTarget(
  key: string,
  elements: HTMLElement[],
  index: number
): HTMLElement | null {
  if (key === 'ArrowRight') {
    return elements[(index + 1) % elements.length]
  }

  if (key === 'ArrowLeft') {
    return elements[(index - 1 + elements.length) % elements.length]
  }

  if (key === 'Home') {
    return elements[0]
  }

  if (key === 'End') {
    return elements[elements.length - 1]
  }

  return null
}

function TabBar(props: TabBarProps): ReactElement {
  const {
    className,
    defaultValue,
    fixed,
    items: itemsProp,
    label,
    value: valueProp,
    onValueChange
  } = props
  const items = itemsProp || []
  const shownItems = items.slice(0, 5)
  const t = useT()
  const link = React.useContext(LinkCtx)
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue ?? items[0]?.value
  )

  const enabledItems = shownItems.filter((item) => !item.disabled)
  // A page that is not in the bar selects no item: Tab still has to reach the bar.
  const tabStop = enabledItems.find((item) => item.value === value) ?? enabledItems[0]

  function onSelect(next: string): void {
    setValue(next)
    onValueChange?.(next)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    const selector = '.gds-mob-tab:not(:disabled)'
    const elements = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(selector)
    )
    const index = elements.findIndex((element) => {
      return element === document.activeElement
    })
    const target = getTabBarTarget(event.key, elements, index)

    if (!target) {
      return
    }

    event.preventDefault()
    target.focus()
  }

  function renderItem(item: TabBarItem): ReactElement {
    const isOn = item.value === value
    const badge = item.badge ?? 0
    const count = badge > 0 ? badge : 0

    function onClick(event: ReactMouseEvent<HTMLElement>): void {
      // A link opened in a new tab leaves this page where it is.
      if (!item.href || !isModifiedClick(event)) {
        onSelect(item.value)
      }

      item.onClick?.(event)
    }

    const itemProps: TabBarItemProps = {
      'aria-current': isOn ? 'page' : undefined,
      'aria-label': count
        ? `${item.label}, ${item.badgeLabel || count}`
        : undefined,
      className: cx('gds-mob-tab', isOn && 'is-on'),
      disabled: item.disabled,
      tabIndex: item === tabStop ? 0 : -1,
      onClick
    }
    const inner = [
      h('span', {
        key: 'i',
        className: 'gds-mob-tab-icon'
      },
        renderIcon(item.icon, 24),
        count > 0 && h('span', {
          'aria-hidden': true,
          className: 'gds-mob-tab-badge'
        },
          getTabBarCount(count)
        )
      ),
      h('span', {
        key: 'l',
        className: 'gds-mob-tab-label'
      },
        item.label
      )
    ]
    let control: ReactElement

    if (item.href && !(link && item.disabled)) {
      control = renderLink(link, {
        href: item.href,
        ...itemProps
      },
        inner
      )
    } else {
      control = h('button', {
        type: 'button',
        ...itemProps
      },
        inner
      )
    }

    return h('li', {
      key: item.value,
      className: 'gds-mob-tabs-item'
    },
      control
    )
  }

  return h('nav', {
    'aria-label': label || t('mobile.tabbar.label', 'Main navigation'),
    className: cx('gds-mob-tabbar', fixed === false && 'is-static', className),
    onKeyDown
  },
    h('ul', { className: 'gds-mob-tabs' },
      shownItems.map(renderItem)
    )
  )
}

export { TabBar }
