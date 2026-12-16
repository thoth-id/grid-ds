const HOLD_MS = 300

const HOLD_SLOP = 8

interface HoldPoint {
  clientX: number
  clientY: number
}

interface HoldPointerEvent extends HoldPoint {
  pointerType: string
  target: EventTarget | null
}

interface Hold {
  armed: boolean
  end(): void
  slipped(event: HoldPoint): boolean
  t: number
}

let activeHold: Hold | null = null

export function holdBlock(event: Event): void {
  const isArmed = activeHold?.armed

  if (isArmed && event.cancelable) {
    event.preventDefault()
  }
}

export function dragHold(event: HoldPointerEvent, card: Element, isImmediate?: boolean): Hold {
  const target = event.target
  const startX = event.clientX
  const startY = event.clientY
  const hold: Hold = {
    armed: isImmediate || event.pointerType !== 'touch',
    end() {
      clearTimeout(hold.t)
      card.classList.remove('is-armed')

      target?.removeEventListener('touchmove', holdBlock)

      if (activeHold === hold) {
        activeHold = null
      }
    },
    slipped(moveEvent) {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY

      const isPressed = !hold.armed
      const hasMoved = Math.sqrt(dx * dx + dy * dy) > HOLD_SLOP

      return isPressed && hasMoved
    },
    t: 0
  }

  function onArm(): void {
    hold.armed = true
    card.classList.add('is-armed')

    target?.addEventListener('touchmove', holdBlock, { passive: false })
  }

  activeHold = hold

  if (!hold.armed) {
    hold.t = setTimeout(onArm, HOLD_MS)
  }

  return hold
}
