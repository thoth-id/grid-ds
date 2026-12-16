import { React, useEffect, useState } from './react'
import type { KeyboardEvent } from 'react'

export interface RovingItem<V> {
  disabled?: boolean
  value: V
}

const useIsoLayoutEffect = typeof window === 'undefined'
  ? useEffect
  : React.useLayoutEffect

function useDismiss(
  ref: { current: Node | null },
  isOpen: boolean,
  close: () => void
): void {
  useEffect(() => {
    if (!isOpen) {
      return
    }

    function onPointerDown(event: PointerEvent): void {
      const { target } = event

      if (!ref.current || !(target instanceof Node)) {
        return
      }

      if (!ref.current.contains(target)) {
        close()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])
}

function useControlled<T>(
  value: T | undefined,
  initial: T
): [T, (value: T) => void] {
  const [state, setState] = useState(initial)
  const isControlled = value !== undefined

  function setValue(next: T): void {
    if (!isControlled) {
      setState(next)
    }
  }

  return [isControlled ? value : state, setValue]
}

function useRoving<V extends string | number>(
  items: RovingItem<V>[],
  value: V | null | undefined,
  pick: (value: V) => void
): (event: KeyboardEvent<HTMLElement>) => void {
  function onKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const { key } = event
    const enabled = items.filter((item) => !item.disabled)
    const index = enabled.findIndex((item) => item.value === value)
    const count = enabled.length
    let next: RovingItem<V> | undefined

    if (key === 'ArrowRight' || key === 'ArrowDown') {
      next = enabled[(index + 1) % count]
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      next = enabled[(index - 1 + count) % count]
    } else if (key === 'Home') {
      next = enabled[0]
    } else if (key === 'End') {
      next = enabled[count - 1]
    }

    if (!next) {
      return
    }

    event.preventDefault()
    pick(next.value)

    const button = event.currentTarget.querySelector<HTMLElement>(
      '[data-v="' + next.value + '"]'
    )

    if (button) {
      button.focus()
    }
  }

  return onKeyDown
}

export { useControlled, useDismiss, useIsoLayoutEffect, useRoving }
