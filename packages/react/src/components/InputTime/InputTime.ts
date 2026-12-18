import { timeMinutes } from '../../../../web/src/dates'
import { pad } from '../../../../web/src/utils'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { inputField, inputHidden, inputId } from '../../shared/input'
import type { InputAffixProps, InputBaseProps, InputComponent } from '../../shared/input'
import { pickerClear, pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers'
import { h, useEffect, useRef } from '../../shared/react'
import type { ForwardedRef, KeyboardEvent, ReactElement } from 'react'

export interface InputTimeOwnProps extends InputAffixProps {
  defaultOpen?: boolean
  hourLabel?: string
  /** 24-hour HH:mm */
  max?: string
  /** 24-hour HH:mm */
  min?: string
  minuteLabel?: string
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** Minute step, default 15 */
  step?: number
  onClose?: () => void
  onOpen?: () => void
}

export type InputTimeProps = InputBaseProps<string | null, HTMLButtonElement, InputTimeOwnProps>

function getInputTimeHours(): string[] {
  const hours: string[] = []

  for (let hour = 0; hour < 24; hour++) {
    hours.push(pad(hour))
  }

  return hours
}

function getInputTimeMinutes(step: number): string[] {
  const minutes: string[] = []

  for (let minute = 0; minute < 60; minute += step) {
    minutes.push(pad(minute))
  }

  return minutes
}

function getInputTimeSibling(element: Element, isDown: boolean): Element | null {
  if (isDown) {
    return element.nextElementSibling
  }

  return element.previousElementSibling
}

function scrollInputTimeColumns(popover: HTMLDivElement): void {
  for (const column of popover.querySelectorAll<HTMLElement>('.gds-time-col')) {
    // Without a value, show the first time inside min and max, as the GPUI field does.
    const selected = column.querySelector<HTMLElement>('[aria-pressed="true"]')
      || column.querySelector<HTMLElement>('.gds-time-opt:not(:disabled)')
    const header = column.querySelector<HTMLElement>('.gds-time-head')

    if (!selected || !header) {
      continue
    }

    const headHeight = header.offsetHeight
    const rowHeight = selected.offsetHeight
    const visibleRows = Math.floor((column.clientHeight - headHeight) / rowHeight)
    const selectedRow = (selected.offsetTop - headHeight) / rowHeight
    const centeredRow = selectedRow - Math.floor((visibleRows - 1) / 2)

    column.scrollTop = Math.max(0, centeredRow) * rowHeight
  }
}

function InputTimeField(
  props: InputTimeProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    defaultValue = null,
    disabled,
    hourLabel,
    locked,
    max,
    min,
    minuteLabel,
    name,
    placeholder,
    step: stepProp,
    value: controlledValue,
    onValueChange
  } = props
  const t = useT()
  const id = inputId(props)
  const step = stepProp || 15
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const state = pickerState(props, ref)
  const popRef = useRef<HTMLDivElement>(null)
  const parts = value ? value.split(':') : []
  const [
    hour,
    minute
  ] = parts
  const low = timeMinutes(min)
  const high = timeMinutes(max)
  const hours = getInputTimeHours()
  const minutes = getInputTimeMinutes(step)

  useEffect(() => {
    const popover = popRef.current

    if (!state.open || !popover) {
      return
    }

    scrollInputTimeColumns(popover)

    if (state.user.current) {
      const target = popover.querySelector<HTMLElement>('[aria-pressed="true"]')
        || popover.querySelector<HTMLElement>('.gds-time-opt:not(:disabled)')

      target?.focus({ preventScroll: true })
    }
  }, [state.open])

  function isAllowed(hour24: string, minuteText: string): boolean {
    const total = Number(hour24) * 60 + Number(minuteText)
    const isAfterMin = low === null || total >= low
    const isBeforeMax = high === null || total <= high

    return isAfterMin && isBeforeMax
  }

  function getFirstMinute(hour24: string): string | undefined {
    return minutes.find((item) => isAllowed(hour24, item))
  }

  function isHourOff(item: string): boolean {
    return getFirstMinute(item) === undefined
  }

  function isMinuteOff(item: string): boolean {
    if (hour) {
      return !isAllowed(hour, item)
    }

    return hours.every((candidate) => !isAllowed(candidate, item))
  }

  function commit(next: string | null): void {
    if (locked) {
      return
    }

    setValue(next)
    onValueChange?.(next)
  }

  function clear(): void {
    commit(null)
  }

  function onClear(): void {
    clear()
    state.btn.current?.focus()
  }

  function pickHour(item: string): void {
    const canKeep = minute && isAllowed(item, minute)
    const nextMinute = canKeep ? minute : getFirstMinute(item)

    commit(`${item}:${nextMinute}`)
  }

  function pickMinute(item: string): void {
    const nextHour = hour || hours.find((candidate) => isAllowed(candidate, item))

    commit(`${nextHour}:${item}`)
    state.close()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      event.preventDefault()
      state.close()

      return
    }

    const element = event.target

    if (!(element instanceof HTMLElement)) {
      return
    }

    const isDown = event.key === 'ArrowDown'
    const isVertical = isDown || event.key === 'ArrowUp'
    const isOption = element.classList.contains('gds-time-opt')

    if (!isOption || !isVertical) {
      return
    }

    event.preventDefault()

    let sibling = getInputTimeSibling(element, isDown)

    while (sibling instanceof HTMLButtonElement && sibling.disabled) {
      sibling = getInputTimeSibling(sibling, isDown)
    }

    if (sibling instanceof HTMLElement && sibling.classList.contains('gds-time-opt')) {
      sibling.focus()
    }
  }

  function renderColumn(
    label: string,
    items: string[],
    current: string | undefined,
    isOff: (item: string) => boolean,
    pick: (item: string) => void
  ): ReactElement {
    function renderItem(item: string): ReactElement {
      function onClick(): void {
        pick(item)
      }

      return h('button', {
        key: item,
        'aria-pressed': item === current,
        className: 'gds-time-opt',
        disabled: isOff(item),
        type: 'button',
        onClick
      },
        item
      )
    }

    return h('div', {
      'aria-label': label,
      className: 'gds-time-col',
      role: 'group'
    },
      h('div', {
        'aria-hidden': true,
        className: 'gds-time-head'
      },
        label
      ),
      items.map(renderItem)
    )
  }

  function renderTrail(): ReactElement | null {
    const isEmpty = value === null || value === undefined

    if (isEmpty || state.frozen) {
      return null
    }

    return pickerClear(t('inputPicker.clear'), onClear)
  }

  const body = h('span', {
    className: value ? 'gds-value gds-mono' : 'gds-placeholder'
  },
    value || placeholder || '--:--'
  )
  const trigger = pickerTrigger(props, id, state, body, 'clock', clear)
  const popName = pickerName(props, id, t('timePicker.label'))
  const popover = state.open && h('div', {
    ...popName,
    ref: popRef,
    className: 'gds-pop gds-time',
    id: `${id}-pop`,
    role: 'dialog',
    onKeyDown
  },
    renderColumn(hourLabel || t('timePicker.hour'), hours, hour, isHourOff, pickHour),
    renderColumn(minuteLabel || t('timePicker.minute'), minutes, minute, isMinuteOff, pickMinute)
  )
  const trail = renderTrail()
  const hidden = inputHidden(name, value, disabled)

  return pickerShell(props, id, state, trigger, popover, trail, hidden)
}

const InputTime: InputComponent<InputTimeProps, HTMLButtonElement> =
  inputField<string | null, HTMLButtonElement, InputTimeProps>(InputTimeField, {
    empty: null,
    pick: true
  })

Input.Time = InputTime

export { InputTime }
