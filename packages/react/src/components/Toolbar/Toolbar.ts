import { cx } from '../../../../core/src/utils'
import { Separator } from '../Separator/Separator'
import { useRoving } from '../../shared/hooks'
import { React, h, useEffect, useRef } from '../../shared/react'
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface ToolbarProps {
  children?: ReactNode
  className?: string
  label?: string
  orientation?: 'horizontal' | 'vertical'
}

const TOOLBAR_CONTROLS = [
  'button:not(:disabled):not([role="menuitem"])',
  'a[href]',
  '[role="button"]:not([aria-disabled="true"])'
].join(', ')

const TOOLBAR_SKIPPED = '[role="menu"], input, textarea, select, [contenteditable]'

function Toolbar(props: ToolbarProps): ReactElement {
  const {
    children,
    className,
    label,
    orientation
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const currentRef = useRef(0)
  const isVertical = orientation === 'vertical'

  function getControls(): HTMLElement[] {
    if (!rootRef.current) {
      return []
    }

    return Array.from(rootRef.current.querySelectorAll<HTMLElement>(TOOLBAR_CONTROLS))
  }

  function apply(): void {
    const controls = getControls()

    if (currentRef.current > controls.length - 1) {
      currentRef.current = Math.max(0, controls.length - 1)
    }

    for (let index = 0; index < controls.length; index++) {
      controls[index].setAttribute('data-v', String(index))
      controls[index].tabIndex = index === currentRef.current ? 0 : -1
    }
  }

  useEffect(() => {
    apply()
  })

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const isInSkipped = event.target instanceof Element
      && event.target.closest(TOOLBAR_SKIPPED) !== null

    if (event.defaultPrevented || isInSkipped) {
      return
    }

    const previousKey = isVertical ? 'ArrowUp' : 'ArrowLeft'
    const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight'
    const keys = [previousKey, nextKey, 'Home', 'End']

    if (!keys.includes(event.key)) {
      return
    }

    const items = getControls().map((_, index) => ({ value: index }))
    const onRoving = useRoving(items, currentRef.current, (value) => {
      currentRef.current = value
      apply()
    })

    onRoving(event)
  }

  function onFocus(event: ReactFocusEvent<HTMLDivElement>): void {
    const index = event.target instanceof HTMLElement
      ? getControls().indexOf(event.target)
      : -1
    const hasMoved = index >= 0 && index !== currentRef.current

    if (hasMoved) {
      currentRef.current = index
      apply()
    }
  }

  const decoratedChildren = React.Children.map(children, (child) => {
    const isPlainSeparator = React.isValidElement<{ orientation?: string }>(child)
      && child.type === Separator
      && !child.props.orientation

    if (isPlainSeparator) {
      return React.cloneElement(child, {
        orientation: isVertical ? 'horizontal' : 'vertical'
      })
    }

    return child
  })

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    'aria-orientation': isVertical ? 'vertical' : 'horizontal',
    className: cx('gds-toolbar', isVertical && 'gds-toolbar--v', className),
    role: 'toolbar',
    onFocus,
    onKeyDown
  },
    decoratedChildren
  )
}

export { Toolbar }
