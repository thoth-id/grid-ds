import { cx } from '../../../core/lib/utils'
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
import type { InputBaseProps } from '../../shared/input'
import { h, useId } from '../../shared/react'
import type {
  CSSProperties,
  ForwardedRef,
  ForwardRefExoticComponent,
  HTMLAttributes,
  KeyboardEvent,
  ReactElement,
  ReactNode,
  RefAttributes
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

export type InputChoiceProps =
  | InputBaseProps<string | null, HTMLInputElement, InputChoiceSingleOwnProps, HTMLAttributes<HTMLFieldSetElement>>
  | InputBaseProps<string[], HTMLInputElement, InputChoiceMultipleOwnProps, HTMLAttributes<HTMLFieldSetElement>>

interface InputChoiceHostOwnProps extends InputChoiceOwnProps {
  multiple?: boolean
}

// One body for both shapes: the value is a string or null, or an array when
// `multiple`. The helpers type the native props and events by the element of
// the ref, so the fieldset is typed as that element too.
type InputChoiceHost = InputBaseProps<
  string | string[] | null,
  HTMLInputElement,
  InputChoiceHostOwnProps,
  HTMLAttributes<HTMLInputElement>
>

function getInputChoiceEmpty(props: InputChoiceHost): string[] | null {
  return props.multiple ? [] : null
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
  const style: CSSProperties & { '--gds-min'?: string } | undefined = minWidth
    ? { '--gds-min': `${minWidth}px` }
    : undefined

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

    function onChange(): void {
      toggle(option.value)
    }

    return h('label', {
      key: option.value,
      className: cx('gds-choice', isDisabled && 'is-disabled')
    },
      h('input', {
        ref: index === stop ? ref : undefined,
        'aria-readonly': (isMultiple && locked) || undefined,
        autoFocus: index === stop ? autoFocus : undefined,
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

  const group = h<HTMLAttributes<HTMLInputElement>, HTMLInputElement>('fieldset', {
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
    }, options.map(renderOption))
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
) as ForwardRefExoticComponent<InputChoiceProps & RefAttributes<HTMLInputElement>>

Input.Choice = InputChoice

export { InputChoice }
