import { fromISO, toISO } from '../../../../core/src/dates'
import { Calendar } from '../Calendar/Calendar'
import type { CalendarWeekStart } from '../Calendar/Calendar'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import { inputField, inputHidden, inputId } from '../../shared/input'
import type { InputAffixProps, InputBaseProps, InputComponent } from '../../shared/input'
import { pickerClear, pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers'
import { h, useState } from '../../shared/react'
import type { ForwardedRef, ReactElement } from 'react'

export interface InputDateOwnProps extends InputAffixProps {
  defaultOpen?: boolean
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string
  /** ISO date, YYYY-MM-DD */
  max?: string
  /** ISO date, YYYY-MM-DD */
  min?: string
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** 0 = Sunday, 1 = Monday */
  weekStart?: CalendarWeekStart
  onClose?: () => void
  onOpen?: () => void
}

export type InputDateProps = InputBaseProps<string | null, HTMLButtonElement, InputDateOwnProps>

function InputDateField(
  props: InputDateProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    defaultValue = null,
    disabled,
    locale: localeProp,
    locked,
    max,
    min,
    name,
    placeholder,
    value: controlledValue,
    weekStart,
    onValueChange
  } = props
  const t = useT()
  const id = inputId(props)
  const locale = useLocale(localeProp)
  const [value, setValue] = useControlled(controlledValue, defaultValue)
  const selected = fromISO(value)
  const [focus, setFocus] = useState(selected || new Date())
  const format = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  function onShow(): void {
    setFocus(selected || new Date())
  }

  const state = pickerState(props, ref, onShow)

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

  function onSelect(date: Date): void {
    const iso = toISO(date)

    commit(iso)
    state.close()
  }

  function onClear(): void {
    clear()
    state.btn.current?.focus()
  }

  function getLabel(): string {
    if (selected) {
      return format.format(selected)
    }

    return placeholder || t('datePicker.placeholder')
  }

  function renderTrail(): ReactElement | null {
    const isEmpty = value === null || value === undefined

    if (isEmpty || state.frozen) {
      return null
    }

    return pickerClear(t('inputPicker.clear'), onClear)
  }

  const label = getLabel()
  const body = h('span', { className: selected ? 'gds-value gds-tnum' : 'gds-placeholder' }, label)
  const trigger = pickerTrigger(props, id, state, body, 'calendar', clear)
  const popName = pickerName(props, id, t('datePicker.label'))
  const minDate = fromISO(min)
  const maxDate = fromISO(max)
  const pop = state.open && h('div', {
    ...popName,
    className: 'gds-pop gds-pop--fit',
    id: `${id}-pop`,
    role: 'dialog'
  },
    h(Calendar, {
      autoFocus: state.user.current,
      focus,
      locale: localeProp,
      max: maxDate,
      min: minDate,
      setFocus,
      value: selected,
      weekStart,
      onClose: state.close,
      onSelect
    })
  )
  const trail = renderTrail()
  const hidden = inputHidden(name, value, disabled)

  return pickerShell(props, id, state, trigger, pop, trail, hidden)
}

const InputDate: InputComponent<InputDateProps, HTMLButtonElement> =
  inputField<string | null, HTMLButtonElement, InputDateProps>(InputDateField, {
    empty: null,
    pick: true
  })

Input.Date = InputDate

export { InputDate }
