import type { IconName } from '../../../../core/src/icons'
import { controlsMove, controlsRove } from '../../../../core/src/keyboard'
import { cx } from '../../../../core/src/utils'
import { Progress } from '../Progress/Progress'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useEffect, useId, useRef } from '../../shared/react'
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  FocusEvent as ReactFocusEvent,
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

export interface PadGridProps {
  children?: ReactNode
  className?: string
  label: string
  minWidth?: number
}

const PAD_SELECTOR = '.gds-pad'

function isPadElement(target: EventTarget): target is Element {
  return target instanceof Element && target.matches(PAD_SELECTOR)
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

function PadGrid(props: PadGridProps): ReactElement {
  const {
    children,
    className,
    label,
    minWidth
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const style: CSSProperties & Record<`--${string}`, string | number> = {
    '--gds-min': `${minWidth || 190}px`
  }

  useEffect(() => {
    if (rootRef.current) {
      controlsRove(rootRef.current, PAD_SELECTOR, document.activeElement)
    }
  })

  function onFocus(event: ReactFocusEvent<HTMLDivElement>): void {
    if (rootRef.current && isPadElement(event.target)) {
      controlsRove(rootRef.current, PAD_SELECTOR, event.target)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (rootRef.current && isPadElement(event.target)) {
      controlsMove(rootRef.current, PAD_SELECTOR, event, true)
    }
  }

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    className: cx('gds-padgrid', className),
    role: 'group',
    style,
    onFocus,
    onKeyDown
  },
    children
  )
}

export { Pad, PadGrid }
