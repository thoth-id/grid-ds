import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { ActionTone, Size } from '../../shared/types'
import type {
  ButtonHTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  SyntheticEvent
} from 'react'

export type HoldButtonHow =
  | 'cancel'
  | 'hold'
  | 'latch'
  | 'press'

export type HoldButtonSize = Size

export type HoldButtonVariant =
  | 'ghost'
  | 'secondary'

export interface HoldButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  defaultPressed?: boolean
  holdThreshold?: number
  icon?: IconName
  pressed?: boolean
  /** Icon name shown instead of `icon` while the button is pressed */
  pressedIcon?: IconName
  releaseDelay?: number
  size?: HoldButtonSize
  tone?: ActionTone
  variant?: HoldButtonVariant
  onPressedChange?: (pressed: boolean, how: HoldButtonHow) => void
}

interface HoldState {
  downAt: number
  end: ((isCancel: boolean) => void) | null
  isDown: boolean
  isPressed: boolean
  isWaiting: boolean
  onPressedChange: HoldButtonProps['onPressedChange']
  releaseTimer: number
  shouldSkipClick: boolean
  wasPressed: boolean
}

function isHoldActionKey(event: ReactKeyboardEvent<HTMLButtonElement>): boolean {
  return event.key === ' ' || event.key === 'Enter'
}

function getHoldHandler<E extends SyntheticEvent<HTMLButtonElement>>(
  name: string,
  userHandler: ((event: E) => void) | undefined,
  handler: (event: E) => void
): (event: E) => void {
  const isGuarded = name === 'onPointerDown' || name === 'onKeyDown'

  function onEvent(event: E): void {
    userHandler?.(event)

    if (!event.defaultPrevented || !isGuarded) {
      handler(event)
    }
  }

  return onEvent
}

function HoldButton(props: HoldButtonProps): ReactElement {
  const {
    children,
    className,
    defaultPressed: defaultPressedProp,
    disabled: isDisabled,
    holdThreshold,
    icon,
    pressed,
    pressedIcon,
    releaseDelay: releaseDelayProp,
    size: sizeProp,
    tone,
    variant: variantProp,
    onBlur,
    onKeyDown,
    onKeyUp,
    onPointerCancel,
    onPointerDown,
    onPointerUp,
    onPressedChange,
    ...rest
  } = props
  const defaultPressed = Boolean(defaultPressedProp)
  const releaseDelay = releaseDelayProp || 0
  const size = sizeProp || 'md'
  const variant = variantProp || 'secondary'
  const t = useT()
  const helpId = useId()
  const [isPressed, setIsPressed] = useControlled(pressed, defaultPressed)
  const stateRef = useRef<HoldState>({
    downAt: 0,
    end: null,
    isDown: false,
    isPressed,
    isWaiting: false,
    onPressedChange,
    releaseTimer: 0,
    shouldSkipClick: false,
    wasPressed: false
  })
  const state = stateRef.current
  const threshold = holdThreshold ?? 300

  state.isPressed = isPressed
  state.onPressedChange = onPressedChange

  function setPressed(value: boolean, how: HoldButtonHow): void {
    state.isPressed = value
    setIsPressed(value)
    onPressedChange?.(value, how)
  }

  function start(): void {
    if (state.isDown) {
      return
    }

    clearTimeout(state.releaseTimer)
    state.isWaiting = false
    state.isDown = true
    state.wasPressed = state.isPressed
    state.downAt = Date.now()

    if (!state.isPressed) {
      setPressed(true, 'press')
    }
  }

  function end(isCancel: boolean): void {
    if (!state.isDown) {
      return
    }

    state.isDown = false

    if (state.wasPressed) {
      if (!isCancel) {
        setPressed(false, 'latch')
      }

      return
    }

    if (isCancel) {
      setPressed(false, 'cancel')

      return
    }

    const isTap = Date.now() - state.downAt < threshold

    if (isTap) {
      onPressedChange?.(true, 'latch')

      return
    }

    if (releaseDelay > 0) {
      state.isWaiting = true
      state.releaseTimer = setTimeout(() => {
        state.isWaiting = false
        setPressed(false, 'hold')
      }, releaseDelay)

      return
    }

    setPressed(false, 'hold')
  }

  state.end = end

  useEffect(() => {
    function release(): void {
      if (state.isDown && state.end) {
        state.end(true)
      }
    }

    function onVisibilityChange(): void {
      if (document.visibilityState === 'hidden') {
        release()
      }
    }

    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      clearTimeout(state.releaseTimer)

      const callback = state.onPressedChange
      const isCancelled = state.isDown && !state.wasPressed

      if (callback && state.isWaiting) {
        callback(false, 'hold')
      } else if (callback && isCancelled) {
        callback(false, 'cancel')
      }
    }
  }, [])

  function onPress(event: ReactPointerEvent<HTMLButtonElement>): void {
    const isPrimaryButton = event.button === 0

    if (!isPrimaryButton || isDisabled) {
      return
    }

    if (event.currentTarget.setPointerCapture) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // The pointer may already be gone
      }
    }

    start()
  }

  function onRelease(): void {
    if (state.isDown) {
      state.shouldSkipClick = true
      setTimeout(() => {
        state.shouldSkipClick = false
      }, 0)
    }

    end(false)
  }

  function onAbort(): void {
    end(true)
  }

  function onKeyPress(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    const isActionKey = isHoldActionKey(event)

    if (!isActionKey) {
      return
    }

    event.preventDefault()

    if (!event.repeat && !isDisabled) {
      start()
    }
  }

  function onKeyRelease(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    const isActionKey = isHoldActionKey(event)

    if (!isActionKey) {
      return
    }

    event.preventDefault()
    end(false)
  }

  function onFocusLost(): void {
    if (state.isDown) {
      end(true)
    }
  }

  function onClick(): void {
    if (state.shouldSkipClick) {
      state.shouldSkipClick = false

      return
    }

    if (!isDisabled) {
      setPressed(!state.isPressed, 'latch')
    }
  }

  const shownIcon = isPressed && pressedIcon ? pressedIcon : icon
  const buttonProps: ButtonHTMLAttributes<HTMLButtonElement> = {
    type: 'button',
    ...rest,
    'aria-describedby': helpId,
    'aria-pressed': isPressed,
    className: cx(
      'gds-btn gds-hold',
      `gds-btn--${variant}`,
      `gds-btn--${size}`,
      tone === 'danger' && 'gds-btn--danger',
      className,
      !children && 'gds-btn--icon'
    ),
    disabled: isDisabled,
    onBlur: getHoldHandler('onBlur', onBlur, onFocusLost),
    onClick,
    onKeyDown: getHoldHandler('onKeyDown', onKeyDown, onKeyPress),
    onKeyUp: getHoldHandler('onKeyUp', onKeyUp, onKeyRelease),
    onPointerCancel: getHoldHandler('onPointerCancel', onPointerCancel, onAbort),
    onPointerDown: getHoldHandler('onPointerDown', onPointerDown, onPress),
    onPointerUp: getHoldHandler('onPointerUp', onPointerUp, onRelease)
  }

  return h(React.Fragment, null,
    h('button', buttonProps,
      shownIcon && h(Icon, { name: shownIcon }),
      children
    ),
    h('span', {
      className: 'gds-sr',
      id: helpId
    },
      t('hold.help')
    )
  )
}

export { HoldButton }
