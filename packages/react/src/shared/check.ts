import { cx } from '../../../web/src/utils'
import type { InputOption } from '../components/InputSelect/InputSelect'
import { Icon } from './icon'
import {
  inputCall,
  inputGroupAttrs,
  inputGroupStop,
  inputId,
  inputLockKeys,
  inputWrap
} from './input'
import type { InputBaseProps } from './input'
import { h, useId } from './react'
import type {
  CSSProperties,
  ForwardedRef,
  HTMLAttributes,
  KeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

/** An option of `Input.Radio` and of `Input.Checkbox` with `options` */
export interface CheckOption extends InputOption {
  /** Second line: under the label in `list`, in the cell in `cells` */
  description?: ReactNode
}

export type CheckLayout = 'cells' | 'list'

/** Props of the option groups (`Input.Radio` and `Input.Checkbox` with `options`) */
export interface CheckGroupOwnProps {
  /** Legend of the group */
  label?: ReactNode
  /** `list` stacks the options; `cells` joins them as cards with a tint when chosen. Default `list`. */
  layout?: CheckLayout
  /** Width of each cell in px, for `layout="cells"`. Default 180. */
  minWidth?: number
  options: CheckOption[]
}

export interface CheckGroupHostOwnProps extends CheckGroupOwnProps {
  orientation?: 'horizontal' | 'vertical'
}

// The helpers type the native props and events by the element of the ref, so
// the fieldset is typed as that element too.
export type CheckGroupHostNative = HTMLAttributes<HTMLInputElement>

export type CheckGroupHost<V> = InputBaseProps<
  V,
  HTMLInputElement,
  CheckGroupHostOwnProps,
  CheckGroupHostNative
>

export interface CheckGroupConfig {
  isOn: (value: string) => boolean
  /** Checkboxes when true, radios otherwise */
  multiple: boolean
  toggle: (value: string) => void
}

function getCheckStyle(
  minWidth: number | undefined
): CSSProperties & { '--gds-min'?: string } | undefined {
  if (!minWidth) {
    return undefined
  }

  return { '--gds-min': `${minWidth}px` }
}

function renderCheckText(option: CheckOption): ReactNode {
  const label = h('span', { className: 'gds-check-label' }, option.label)

  if (!option.description) {
    return label
  }

  return h('span', { className: 'gds-check-text' },
    label,
    h('span', { className: 'gds-check-desc' }, option.description)
  )
}

// Body shared by Input.Radio and Input.Checkbox with `options`: native inputs in a fieldset, as a list or as joined cells.
function checkGroup<V>(
  props: CheckGroupHost<V>,
  ref: ForwardedRef<HTMLInputElement>,
  config: CheckGroupConfig
): ReactElement {
  const {
    autoFocus,
    disabled,
    label,
    layout,
    locked,
    minWidth,
    name,
    options: optionsProp,
    orientation,
    required
  } = props
  const {
    isOn,
    multiple,
    toggle
  } = config
  const options = optionsProp || []
  const id = inputId(props)
  const autoName = useId()
  const groupName = name || autoName
  const isCells = layout === 'cells'
  const isFrozen = locked || disabled
  const stop = inputGroupStop(options, isOn)

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (locked) {
      inputLockKeys(event)
    }
  }

  function renderOption(option: CheckOption, index: number): ReactElement {
    const isDisabled = option.disabled || disabled
    const isStop = index === stop

    function onChange(): void {
      if (isFrozen) {
        return
      }

      toggle(option.value)
    }

    return h('label', {
      key: option.value,
      className: cx(
        isCells ? 'gds-check-cell' : 'gds-check',
        isDisabled && 'is-disabled'
      )
    },
      h('input', {
        ref: isStop ? ref : undefined,
        'aria-readonly': (multiple && locked) || undefined,
        autoFocus: isStop ? autoFocus : undefined,
        checked: isOn(option.value),
        className: 'gds-check-input',
        disabled: isDisabled || undefined,
        name: groupName,
        type: multiple ? 'checkbox' : 'radio',
        value: option.value,
        onChange
      }),
      h('span', {
        'aria-hidden': true,
        className: multiple ? 'gds-check-box' : 'gds-radio-dot'
      },
        multiple && h(Icon, {
          className: 'gds-check-mark',
          name: 'check',
          size: 12
        })
      ),
      renderCheckText(option)
    )
  }

  const items = options.map(renderOption)
  const group = h<CheckGroupHostNative, HTMLInputElement>('fieldset', {
    ...inputGroupAttrs(props, id),
    'aria-readonly': (!multiple && locked) || undefined,
    'aria-required': (!multiple && required) || undefined,
    className: cx('gds-check-group', !isCells && orientation === 'horizontal' && 'is-row'),
    role: multiple ? undefined : 'radiogroup',
    onKeyDown
  },
    label && h('legend', { className: 'gds-label' }, label),
    isCells ? h('div', {
      className: 'gds-check-cells',
      style: getCheckStyle(minWidth)
    }, items) : items
  )

  return inputWrap({
    ...props,
    label: null
  }, id, group)
}

export { checkGroup }
