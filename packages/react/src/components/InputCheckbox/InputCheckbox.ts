import { cx } from '../../../../web/src/utils'
import { Input } from '../Input/Input'
import { checkGroup } from '../../shared/check'
import type { CheckGroupHost, CheckGroupOwnProps } from '../../shared/check'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { inputAttrs, inputChain, inputField, inputId, inputRef, inputWrap } from '../../shared/input'
import type { InputBaseProps, InputTextNative, InputComponent } from '../../shared/input'
import { React, h, useEffect, useRef } from '../../shared/react'
import type {
  ChangeEvent,
  ForwardedRef,
  HTMLAttributes,
  ReactElement,
  ReactNode
} from 'react'

export interface InputCheckboxOwnProps {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: ReactNode
  /** Without `options` this is one checkbox. With them it is a group (see `InputCheckboxGroupProps`). */
  options?: undefined
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void
}

export interface InputCheckboxNativeProps {
  value?: string
}

/** One checkbox: `value` is `true`, `false` or `null` (indeterminate) */
export type InputCheckboxSingleProps = InputBaseProps<
  boolean | null,
  HTMLInputElement,
  InputCheckboxOwnProps,
  InputTextNative
> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: InputCheckboxNativeProps
}

/** A group of checkboxes in a fieldset: `value` is the array of checked option values */
export type InputCheckboxGroupProps = InputBaseProps<
  string[],
  HTMLInputElement,
  CheckGroupOwnProps,
  HTMLAttributes<HTMLFieldSetElement>
>

export type InputCheckboxProps = InputCheckboxSingleProps | InputCheckboxGroupProps

// The field helpers take `onValueChange` with the full value type; the public
// prop narrows it to boolean.
type InputCheckboxHost = Omit<InputCheckboxSingleProps, 'onValueChange'> & {
  onValueChange?: (value: boolean | null) => void
}

type InputCheckboxGroupHost = CheckGroupHost<string[]>

type InputCheckboxHostProps = InputCheckboxHost | InputCheckboxGroupHost

function InputCheckboxField(
  props: InputCheckboxHost,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    defaultValue = false,
    disabled,
    label,
    locked,
    value: valueProp,
    onValueChange
  } = props
  const id = inputId(props)
  const [value, setValue] = useControlled(valueProp, defaultValue)
  const ownRef = useRef<HTMLInputElement | null>(null)
  const setRef = inputRef(ref, ownRef)
  const isFrozen = locked || disabled
  const isIndeterminate = value === null || value === undefined

  useEffect(() => {
    if (ownRef.current) {
      ownRef.current.indeterminate = isIndeterminate
    }
  })

  function onChange(event: ChangeEvent<HTMLInputElement>): void {
    if (isFrozen) {
      event.target.indeterminate = isIndeterminate

      return
    }

    const next = value !== true

    setValue(next)
    onValueChange?.(next)
  }

  const box = h('label', {
    className: cx('gds-check', disabled && 'is-disabled'),
    htmlFor: id
  },
    h('input', {
      ...inputAttrs(props, id),
      ref: setRef,
      'aria-checked': isIndeterminate ? 'mixed' : undefined,
      checked: value === true,
      className: 'gds-check-input',
      placeholder: undefined,
      readOnly: undefined,
      type: 'checkbox',
      onChange: inputChain(props, 'onChange', onChange)
    }),
    h('span', {
      'aria-hidden': true,
      className: 'gds-check-box'
    },
      h(Icon, {
        className: 'gds-check-mark',
        name: 'check',
        size: 12
      }),
      h('span', { className: 'gds-check-dash' })
    ),
    label && h('span', { className: 'gds-check-label' }, label)
  )

  return inputWrap({
    ...props,
    label: null
  }, id, box)
}

function InputCheckboxGroupField(
  props: InputCheckboxGroupHost,
  ref: ForwardedRef<HTMLInputElement>
): ReactElement {
  const {
    defaultValue,
    value: controlledValue,
    onValueChange
  } = props
  const [value, setValue] = useControlled(controlledValue, defaultValue ?? [])

  function toggle(optionValue: string): void {
    const next = value.includes(optionValue)
      ? value.filter((item) => item !== optionValue)
      : value.concat(optionValue)

    setValue(next)
    onValueChange?.(next)
  }

  return checkGroup(props, ref, {
    isOn: (optionValue) => value.includes(optionValue),
    multiple: true,
    toggle
  })
}

const InputCheckboxSingle = inputField<boolean | null, HTMLInputElement, InputCheckboxHost>(
  InputCheckboxField,
  {
    empty: false,
    pick: true
  }
)

const InputCheckboxGroup = inputField<string[], HTMLInputElement, InputCheckboxGroupHost>(
  InputCheckboxGroupField,
  {
    empty: [],
    pick: true
  }
)

// Two bodies with their own hooks, so the shape follows `options` and a form
// value stays a boolean or an array.
const InputCheckbox = React.forwardRef<HTMLInputElement, InputCheckboxHostProps>(
  function InputCheckbox(props, ref) {
    if (props.options) {
      return h(InputCheckboxGroup, {
        ...props,
        ref
      })
    }

    return h(InputCheckboxSingle, {
      ...props,
      ref
    })
  }
) as InputComponent<InputCheckboxProps, HTMLInputElement>

Input.Checkbox = InputCheckbox

export { InputCheckbox }
