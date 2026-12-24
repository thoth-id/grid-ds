import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { Progress } from '../Progress/Progress'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useId } from '../../shared/react'
import type {
  ButtonHTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode
} from 'react'

type PadButtonAttributes = ButtonHTMLAttributes<HTMLButtonElement>

export interface PadProps
  extends Omit<PadButtonAttributes, 'onSelect' | 'children'> {
  active?: boolean
  disabled?: boolean
  icon?: IconName
  label: ReactNode
  meta?: ReactNode
  progress?: number
  selected?: boolean
  shortcut?: string
  onSelect?: () => void
  onTrigger?: () => void
}

function Pad(props: PadProps): ReactElement {
  const {
    active,
    className,
    disabled: isDisabled,
    icon,
    label,
    meta,
    progress,
    selected: isSelected,
    shortcut,
    onSelect,
    onTrigger,
    ...rest
  } = props
  const t = useT()
  const helpId = useId()
  const hasState = active !== undefined
  const progressValue = Math.max(0, Math.min(100, progress ?? 0))

  function onClick(event: ReactMouseEvent<HTMLButtonElement>): void {
    if (isDisabled) {
      return
    }

    if (event.shiftKey && onSelect) {
      onSelect()
    } else if (onTrigger) {
      onTrigger()
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    const isSelectKey = event.key === 'Enter' && event.shiftKey

    if (isSelectKey && onSelect) {
      event.preventDefault()
      onSelect()
    }
  }

  function onContextMenu(event: ReactMouseEvent<HTMLButtonElement>): void {
    if (!onSelect) {
      return
    }

    event.preventDefault()

    if (!isDisabled) {
      onSelect()
    }
  }

  return h('div', { className: cx('gds-pad-cell', className) },
    h('button', {
      type: 'button',
      ...rest,
      'aria-current': isSelected ? 'true' : undefined,
      'aria-describedby': onSelect ? helpId : undefined,
      'aria-keyshortcuts': shortcut || undefined,
      'aria-pressed': hasState ? Boolean(active) : undefined,
      className: cx('gds-pad', isSelected && 'is-selected', active && 'is-active'),
      disabled: isDisabled,
      onClick,
      onContextMenu,
      onKeyDown
    },
      h('span', { className: 'gds-pad-top' },
        icon ? h(Icon, { name: icon }) : h('span'),
        shortcut && h('kbd', { className: 'gds-kbd' }, shortcut)
      ),
      h('span', { className: 'gds-pad-text' },
        h('span', { className: 'gds-pad-label' },
          label
        ),
        meta && h('span', { className: 'gds-pad-meta' },
          meta
        )
      )
    ),
    onSelect && h('span', {
      className: 'gds-sr',
      id: helpId
    },
      t('pad.help')
    ),
    active && h(Progress, {
      className: 'gds-pad-bar',
      label: t('pad.progress', { name: String(label) }),
      value: progressValue
    })
  )
}

export { Pad }
