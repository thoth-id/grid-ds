import { COLOR_HEX, COLOR_PRESETS, colorHex, colorHsv, colorNorm } from '../../../../web/src/color'
import type { Hsv } from '../../../../web/src/color'
import { clamp } from '../../../../web/src/utils'
import { Input } from '../Input/Input'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { useT } from '../../shared/i18n'
import { inputField, inputHidden, inputId } from '../../shared/input'
import type { InputAffixProps, InputBaseProps, InputComponent } from '../../shared/input'
import { pickerName, pickerShell, pickerState, pickerTrigger } from '../../shared/pickers'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  ChangeEvent,
  ForwardedRef,
  KeyboardEvent,
  PointerEvent,
  ReactElement,
  RefObject
} from 'react'

export interface InputColorOwnProps extends InputAffixProps {
  defaultOpen?: boolean
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** Swatches in the popover, as #rrggbb. 8 fit one row. */
  presets?: string[]
  onClose?: () => void
  onOpen?: () => void
}

export type InputColorProps = InputBaseProps<string, HTMLButtonElement, InputColorOwnProps>

type InputColorDragHandler = (event: PointerEvent<HTMLDivElement>, rect: DOMRect) => void

const INPUT_COLOR_DEFAULT = '#111111'

const INPUT_COLOR_AREA_STEPS: Record<string, number[] | undefined> = {
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1]
}

const INPUT_COLOR_HUE_STEPS: Record<string, number | undefined> = {
  ArrowDown: -1,
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: 1
}

function getInputColorDrag(
  ref: RefObject<HTMLDivElement | null>,
  handler: InputColorDragHandler
) {
  function onPointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (!ref.current) {
      return
    }

    ref.current.setPointerCapture(event.pointerId)
    handler(event, ref.current.getBoundingClientRect())
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>): void {
    const isPressed = (event.buttons & 1) !== 0

    if (ref.current && isPressed) {
      handler(event, ref.current.getBoundingClientRect())
    }
  }

  return {
    onPointerDown,
    onPointerMove
  }
}

function InputColorField(
  props: InputColorProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    defaultValue,
    disabled,
    locked,
    name,
    presets,
    value: controlledValue,
    onValueChange
  } = props
  const t = useT()
  const id = inputId(props)
  const state = pickerState(props, ref)
  const initialValue = colorNorm(defaultValue, INPUT_COLOR_DEFAULT)
  const [rawValue, setValue] = useControlled(controlledValue, initialValue)
  const value = colorNorm(rawValue, INPUT_COLOR_DEFAULT)
  const [hsv, setHsv] = useState(() => colorHsv(value))
  const [text, setText] = useState(value)
  const areaRef = useRef<HTMLDivElement>(null)
  const hueRef = useRef<HTMLDivElement>(null)
  const hueColor = colorHex({
    h: hsv.h,
    s: 1,
    v: 1
  })
  const saturation = Math.round(hsv.s * 100)
  const brightness = Math.round(hsv.v * 100)

  useEffect(() => {
    if (value !== colorHex(hsv)) {
      const nextHsv = colorHsv(value)

      setHsv(nextHsv)
    }

    setText(value)
  }, [value])

  function commit(color: Hsv): void {
    if (locked) {
      return
    }

    const hex = colorHex(color)

    setHsv(color)
    setValue(hex)
    setText(hex)
    onValueChange?.(hex)
  }

  function onArea(event: PointerEvent<HTMLDivElement>, rect: DOMRect): void {
    commit({
      h: hsv.h,
      s: clamp((event.clientX - rect.left) / rect.width),
      v: 1 - clamp((event.clientY - rect.top) / rect.height)
    })
  }

  function onHue(event: PointerEvent<HTMLDivElement>, rect: DOMRect): void {
    const position = clamp((event.clientX - rect.left) / rect.width)

    commit({
      h: Math.min(359.9, position * 360),
      s: hsv.s,
      v: hsv.v
    })
  }

  function onAreaKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const step = INPUT_COLOR_AREA_STEPS[event.key]

    if (!step) {
      return
    }

    event.preventDefault()

    const amount = event.shiftKey ? 0.1 : 0.01

    commit({
      h: hsv.h,
      s: clamp(hsv.s + step[0] * amount),
      v: clamp(hsv.v + step[1] * amount)
    })
  }

  function onHueKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const step = INPUT_COLOR_HUE_STEPS[event.key]

    if (!step) {
      return
    }

    event.preventDefault()

    const amount = event.shiftKey ? 10 : 1

    commit({
      h: (hsv.h + step * amount + 360) % 360,
      s: hsv.s,
      v: hsv.v
    })
  }

  function onHexChange(event: ChangeEvent<HTMLInputElement>): void {
    const typed = event.target.value
    const hex = typed.charAt(0) === '#' ? typed : `#${typed}`

    setText(typed)

    if (COLOR_HEX.test(hex)) {
      const color = colorHsv(hex)

      commit(color)
    }
  }

  function onHexBlur(): void {
    setText(value)
  }

  function renderPreset(color: string): ReactElement {
    function onClick(): void {
      const hsvColor = colorHsv(color)

      commit(hsvColor)
    }

    const isPressed = colorNorm(color, '') === value

    return h('button', {
      key: color,
      'aria-label': color,
      'aria-pressed': isPressed,
      className: 'gds-color-preset',
      style: { background: color },
      type: 'button',
      onClick
    },
      isPressed && h('span', {
        'aria-hidden': true,
        className: 'gds-color-mark'
      },
        h(Icon, {
          name: 'check',
          size: 14
        })
      )
    )
  }

  const areaDrag = getInputColorDrag(areaRef, onArea)
  const hueDrag = getInputColorDrag(hueRef, onHue)
  const swatch = h('span', {
    className: 'gds-swatch',
    style: { background: value }
  })
  const body = h('span', { className: 'gds-color-val' },
    swatch,
    h('span', { className: 'gds-mono' }, value)
  )
  const trigger = pickerTrigger(props, id, state, body, 'caret')
  const popName = pickerName(props, id, t('colorPicker.label'))
  const areaValueText = t('colorPicker.areaValue', {
    s: saturation,
    v: brightness
  })
  const pop = state.open && h('div', {
    ...popName,
    className: 'gds-pop gds-color',
    id: `${id}-pop`,
    role: 'dialog'
  },
    h('div', {
      ...areaDrag,
      ref: areaRef,
      'aria-label': t('colorPicker.area'),
      'aria-valuemax': 100,
      'aria-valuemin': 0,
      'aria-valuenow': saturation,
      'aria-valuetext': areaValueText,
      className: 'gds-color-area',
      role: 'slider',
      style: { backgroundColor: hueColor },
      tabIndex: 0,
      onKeyDown: onAreaKeyDown
    },
      h('span', {
        className: 'gds-color-thumb',
        style: {
          background: value,
          left: `${hsv.s * 100}%`,
          top: `${(1 - hsv.v) * 100}%`
        }
      })
    ),
    h('div', {
      ...hueDrag,
      ref: hueRef,
      'aria-label': t('colorPicker.hue'),
      'aria-valuemax': 360,
      'aria-valuemin': 0,
      'aria-valuenow': Math.round(hsv.h),
      className: 'gds-color-hue',
      role: 'slider',
      tabIndex: 0,
      onKeyDown: onHueKeyDown
    },
      h('span', {
        className: 'gds-color-thumb gds-color-thumb--bar',
        style: {
          background: hueColor,
          left: `${hsv.h / 360 * 100}%`
        }
      })
    ),
    h('div', { className: 'gds-color-presets' },
      (presets || COLOR_PRESETS).map(renderPreset)
    ),
    h('input', {
      'aria-label': t('colorPicker.hex'),
      className: 'gds-input gds-mono',
      spellCheck: false,
      value: text,
      onBlur: onHexBlur,
      onChange: onHexChange
    })
  )
  const hidden = inputHidden(name, value, disabled)

  return pickerShell(props, id, state, trigger, pop, null, hidden)
}

const InputColor: InputComponent<InputColorProps, HTMLButtonElement> =
  inputField<string, HTMLButtonElement, InputColorProps>(InputColorField, {
    empty: INPUT_COLOR_DEFAULT,
    pick: true
  })

Input.Color = InputColor

export { InputColor }
