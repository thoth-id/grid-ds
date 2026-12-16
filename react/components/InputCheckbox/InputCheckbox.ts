import { cx } from '../../../core/lib/utils'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { inputAttrs, inputChain, inputField, inputId, inputRef, inputWrap } from '../../shared/input'
import type { InputBaseProps, InputTextNative } from '../../shared/input'
import { h, useEffect, useRef } from '../../shared/react'
import type {
  ChangeEvent,
  ForwardedRef,
  ForwardRefExoticComponent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface InputCheckboxOwnProps {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: ReactNode
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void
}

export interface InputCheckboxNativeProps {
  value?: string
}

export type InputCheckboxProps = InputBaseProps<
  boolean | null,
  HTMLInputElement,
  InputCheckboxOwnProps,
  InputTextNative
> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: InputCheckboxNativeProps
}

// The field helpers take `onValueChange` with the full value type; the public
// prop narrows it to boolean.
type InputCheckboxHost = Omit<InputCheckboxProps, 'onValueChange'> & {
  onValueChange?: (value: boolean | null) => void
}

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

const InputCheckbox = inputField<boolean | null, HTMLInputElement, InputCheckboxHost>(
  InputCheckboxField,
  {
    empty: false,
    pick: true
  }
) as ForwardRefExoticComponent<InputCheckboxProps & RefAttributes<HTMLInputElement>>

Input.Checkbox = InputCheckbox

export { InputCheckbox }
