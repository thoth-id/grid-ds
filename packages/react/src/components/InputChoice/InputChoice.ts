import { cx } from '../../../../core/src/utils'
import { Input } from '../Input/Input'
import type { InputOption } from '../InputSelect/InputSelect'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import {
  inputCall,
  inputField,
  inputGroupAttrs,
  inputGroupStop,
  inputId,
  inputLockKeys,
  inputWrap
} from '../../shared/input'
import type { InputBaseProps, InputComponent } from '../../shared/input'
import { h, useId } from '../../shared/react'
import type {
  CSSProperties,
  ForwardedRef,
  HTMLAttributes,
  KeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface InputChoiceOption extends InputOption {
  description?: ReactNode
}

export interface InputChoiceOwnProps {
  /** Legend of the group */
  label?: ReactNode
  /** Width of each cell in px. Default 180. */
  minWidth?: number
  options: InputChoiceOption[]
}

export interface InputChoiceSingleOwnProps extends InputChoiceOwnProps {
  multiple?: false
}

export interface InputChoiceMultipleOwnProps extends InputChoiceOwnProps {
  multiple: true
}

type InputChoiceNative = HTMLAttributes<HTMLFieldSetElement>

export type InputChoiceProps =
  | InputBaseProps<string | null, HTMLInputElement, InputChoiceSingleOwnProps, InputChoiceNative>
  | InputBaseProps<string[], HTMLInputElement, InputChoiceMultipleOwnProps, InputChoiceNative>

interface InputChoiceHostOwnProps extends InputChoiceOwnProps {
  multiple?: boolean
}

// One body for both shapes: the value is a string or null, or an array when
// `multiple`. The helpers type the native props and events by the element of
// the ref, so the fieldset is typed as that element too.
type InputChoiceHostNative = HTMLAttributes<HTMLInputElement>

type InputChoiceHost = InputBaseProps<
  string | string[] | null,
  HTMLInputElement,
  InputChoiceHostOwnProps,
  InputChoiceHostNative
>

function getInputChoiceEmpty(props: InputChoiceHost): string[] | null {
  return props.multiple ? [] : null
}

function getInputChoiceStyle(
  minWidth: number | undefined
): CSSProperties & { '--gds-min'?: string } | undefined {
  if (!minWidth) {
    return undefined
  }

  return { '--gds-min': `${minWidth}px` }
}

function InputChoiceField(
  props: InputChoiceHost,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    autoFocus,
    defaultValue,
    disabled,
    label,
    locked,
    minWidth,
    multiple,
    name,
    options: optionsProp,
    required,
    value: controlledValue,
    onValueChange
  } = props
  const options = optionsProp || []
  const id = inputId(props)
  const autoName = useId()
  const groupName = name || autoName
  const isMultiple = Boolean(multiple)
  const isSingle = !isMultiple
  const emptyValue = isMultiple ? [] : null
  const [value, setValue] = useControlled(controlledValue, defaultValue ?? emptyValue)
  const isFrozen = locked || disabled

  function isOn(optionValue: string): boolean {
    if (Array.isArray(value)) {
      return value.indexOf(optionValue) >= 0
    }

    return value === optionValue
  }

  const stop = inputGroupStop(options, isOn)
  const style = getInputChoiceStyle(minWidth)

  function getNext(optionValue: string): string | string[] {
    if (!Array.isArray(value)) {
      return optionValue
    }

    if (isOn(optionValue)) {
      return value.filter((item) => item !== optionValue)
    }

    return value.concat(optionValue)
  }

  function toggle(optionValue: string): void {
    if (isFrozen) {
      return
    }

    const next = getNext(optionValue)

    setValue(next)
    onValueChange?.(next)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (locked) {
      inputLockKeys(event)
    }
  }

  function renderOption(option: InputChoiceOption, index: number): ReactElement {
    const isDisabled = option.disabled || disabled
    const isStop = index === stop

    function onChange(): void {
      toggle(option.value)
    }

    return h('label', {
      key: option.value,
      className: cx('gds-choice', isDisabled && 'is-disabled')
    },
      h('input', {
        ref: isStop ? ref : undefined,
        'aria-readonly': (isMultiple && locked) || undefined,
        autoFocus: isStop ? autoFocus : undefined,
        checked: isOn(option.value),
        className: 'gds-check-input',
        disabled: isDisabled || undefined,
        name: groupName,
        type: isMultiple ? 'checkbox' : 'radio',
        value: option.value,
        onChange
      }),
      h('span', {
        'aria-hidden': true,
        className: isMultiple ? 'gds-check-box' : 'gds-radio-dot'
      },
        isMultiple && h(Icon, {
          className: 'gds-check-mark',
          name: 'check',
          size: 12
        })
      ),
      h('span', { className: 'gds-choice-text' },
        h('span', { className: 'gds-choice-title' }, option.label),
        option.description && h('span', { className: 'gds-choice-desc' }, option.description)
      )
    )
  }

  const group = h<InputChoiceHostNative, HTMLInputElement>('fieldset', {
    ...inputGroupAttrs(props, id),
    'aria-readonly': (isSingle && locked) || undefined,
    'aria-required': (isSingle && required) || undefined,
    className: 'gds-choices',
    role: isMultiple ? undefined : 'radiogroup',
    onKeyDown
  },
    label && h('legend', { className: 'gds-label' }, label),
    h('div', {
      className: 'gds-choices-grid',
      style
    },
      options.map(renderOption)
    )
  )

  return inputWrap({
    ...props,
    label: null
  }, id, group)
}

const InputChoice = inputField<string | string[] | null, HTMLInputElement, InputChoiceHost>(
  InputChoiceField,
  {
    empty: getInputChoiceEmpty,
    pick: true
  }
) as InputComponent<InputChoiceProps, HTMLInputElement>

Input.Choice = InputChoice

export { InputChoice }
