import { audioClamp, audioPan, audioSnap } from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { h, useRef } from '../../shared/react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement
} from 'react'

export interface XYValue {
  x: number
  y: number
}

export interface XYPadProps {
  bigStep?: number
  className?: string
  defaultValue?: XYValue
  disabled?: boolean
  formatX?: (x: number) => string
  formatY?: (y: number) => string
  id?: string
  label?: string
  showValue?: boolean
  size?: number
  step?: number
  value?: XYValue
  xLabel?: string
  xMax?: number
  xMin?: number
  yLabel?: string
  yMax?: number
  yMin?: number
  onValueChange?: (value: XYValue) => void
}

type XYPadVars = CSSProperties & Record<`--${string}`, string | number>

function XYPad(props: XYPadProps): ReactElement {
  const {
    bigStep,
    className,
    defaultValue,
    disabled: isDisabled,
    formatX: formatXProp,
    formatY: formatYProp,
    id,
    label,
    showValue: showValueProp,
    size: sizeProp,
    step: stepProp,
    value: valueProp,
    xLabel,
    xMax,
    xMin,
    yLabel,
    yMax,
    yMin,
    onValueChange
  } = props
  const shouldShowValue = showValueProp !== false
  const t = useT()
  const minX = xMin ?? -100
  const maxX = xMax ?? 100
  const minY = yMin ?? 0
  const maxY = yMax ?? 100
  const step = stepProp || 1
  const bigStepSize = bigStep || step * 10
  const size = sizeProp || 200
  const initial = defaultValue || {
    x: audioClamp(0, minX, maxX),
    y: minY
  }
  const [value, setValue] = useControlled<XYValue>(valueProp, initial)
  const dragRef = useRef(false)
  const nameX = xLabel || t('xy.pan')
  const nameY = yLabel || t('xy.send')
  const isPanRange = minX === -100 && maxX === 100

  function formatX(x: number): string {
    if (formatXProp) {
      return formatXProp(x)
    }

    if (isPanRange) {
      return audioPan(x, t)
    }

    return String(x)
  }

  function formatY(y: number): string {
    if (formatYProp) {
      return formatYProp(y)
    }

    return `${y}%`
  }

  function commit(nextX: number, nextY: number): void {
    const snappedX = audioSnap(nextX, minX, maxX, step)
    const snappedY = audioSnap(nextY, minY, maxY, step)
    const isSameX = snappedX === value.x
    const isSameY = snappedY === value.y

    if (isSameX && isSameY) {
      return
    }

    const next = {
      x: snappedX,
      y: snappedY
    }

    setValue(next)
    onValueChange?.(next)
  }

  function moveTo(event: ReactPointerEvent<HTMLDivElement>): void {
    const rect = event.currentTarget.getBoundingClientRect()
    const fractionX = audioClamp((event.clientX - rect.left) / rect.width, 0, 1)
    const fractionY = audioClamp(1 - (event.clientY - rect.top) / rect.height, 0, 1)

    commit(
      minX + fractionX * (maxX - minX),
      minY + fractionY * (maxY - minY)
    )
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const isNotPrimary = event.button !== 0

    if (isDisabled || isNotPrimary) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = true
    moveTo(event)
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (dragRef.current) {
      moveTo(event)
    }
  }

  function onPointerEnd(): void {
    dragRef.current = false
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (isDisabled) {
      return
    }

    if (event.key === 'Home') {
      event.preventDefault()
      commit(initial.x, initial.y)

      return
    }

    const amount = event.shiftKey ? bigStepSize : step
    const deltas: Record<string, [number, number] | undefined> = {
      ArrowDown: [0, -amount],
      ArrowLeft: [-amount, 0],
      ArrowRight: [amount, 0],
      ArrowUp: [0, amount]
    }
    const delta = deltas[event.key]

    if (!delta) {
      return
    }

    event.preventDefault()
    commit(
      audioClamp(value.x + delta[0], minX, maxX),
      audioClamp(value.y + delta[1], minY, maxY)
    )
  }

  function onDoubleClick(): void {
    if (!isDisabled) {
      commit(initial.x, initial.y)
    }
  }

  const left = `${(value.x - minX) / (maxX - minX) * 100}%`
  const top = `${(1 - (value.y - minY) / (maxY - minY)) * 100}%`
  const textX = formatX(value.x)
  const textY = formatY(value.y)
  const text = `${nameX} ${textX}, ${nameY} ${textY}`
  const style: XYPadVars = { '--gds-s': `${size}px` }

  return h('div', {
    className: cx('gds-xy', isDisabled && 'is-disabled', className),
    style
  },
    h('div', {
      'aria-disabled': isDisabled || undefined,
      'aria-label': label || t('xy.label', {
        x: nameX,
        y: nameY.toLowerCase()
      }),
      'aria-valuemax': maxX,
      'aria-valuemin': minX,
      'aria-valuenow': value.x,
      'aria-valuetext': text,
      className: 'gds-xy-pad',
      id,
      role: 'slider',
      tabIndex: isDisabled ? -1 : 0,
      onDoubleClick,
      onKeyDown,
      onPointerCancel: onPointerEnd,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd
    },
      h('span', {
        'aria-hidden': true,
        className: 'gds-xy-q'
      }),
      h('span', {
        'aria-hidden': true,
        className: 'gds-xy-h',
        style: { top }
      }),
      h('span', {
        'aria-hidden': true,
        className: 'gds-xy-v',
        style: { left }
      }),
      h('span', {
        'aria-hidden': true,
        className: 'gds-xy-dot',
        style: {
          left,
          top
        }
      })
    ),
    shouldShowValue && h('div', { className: 'gds-xy-vals' },
      h('output', null,
        h('span', null, nameX),
        textX
      ),
      h('output', null,
        h('span', null, nameY),
        textY
      )
    )
  )
}

export { XYPad }
