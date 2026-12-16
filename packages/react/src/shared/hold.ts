import { holdBlock } from '../../../core/src/hold'
import { useEffect } from './react'

// A touchmove listener must exist before the touch starts,
// or the browser sends the moves as non-cancelable.
function useHoldGuard(ref: { current: HTMLElement | null }): void {
  useEffect(() => {
    const element = ref.current

    if (!element) {
      return
    }

    element.addEventListener('touchmove', holdBlock, { passive: false })

    return () => {
      element.removeEventListener('touchmove', holdBlock)
    }
  }, [])
}

export { useHoldGuard }
