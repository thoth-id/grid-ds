const TOAST_DURATION = 5000

const TOAST_LIMIT = 3

export interface ToastAction {
  label: string
  onClick: () => void
}

/**
 * `title` and `description` are React nodes in the components:
 * core does not depend on React, so the node type is a parameter.
 */
export interface ToastOptions<N = unknown> {
  action?: ToastAction
  description?: N
  duration?: number
  title: N
  tone?: string
  /** Called once when the toast closes: by the user, the timeout, `Toast.close` or when a newer toast pushes it out */
  onClose?: () => void
}

export interface ToastItem<N = unknown> extends ToastOptions<N> {
  duration: number
  id: number
  tone: string
}

export interface ToastStore {
  id: number
  items: ToastItem[]
  subs: (() => void)[]
}

interface ToastTimer {
  id?: ReturnType<typeof setTimeout>
  left: number
  startedAt: number
}

export const toasts: ToastStore = {
  id: 0,
  items: [],
  subs: []
}

const timers = new Map<number, ToastTimer>()

let isHeld = false

function startTimer(id: number, timer: ToastTimer): void {
  timer.startedAt = Date.now()
  timer.id = setTimeout(() => {
    closeToast(id)
  }, timer.left)
}

function dropTimer(id: number): void {
  clearTimeout(timers.get(id)?.id)
  timers.delete(id)
}

/** Stops the time of every toast while someone reads or uses one, and goes on with what was left. */
export function holdToasts(held: boolean): void {
  if (held === isHeld) {
    return
  }

  isHeld = held

  for (const [id, timer] of timers) {
    if (held) {
      clearTimeout(timer.id)
      timer.left = Math.max(0, timer.left - (Date.now() - timer.startedAt))
    } else {
      startTimer(id, timer)
    }
  }
}

function emitToasts(): void {
  for (const subscriber of toasts.subs) {
    subscriber()
  }
}

export function subscribeToasts(listener: () => void): () => void {
  toasts.subs.push(listener)

  return () => {
    toasts.subs = toasts.subs.filter((subscriber) => subscriber !== listener)
  }
}

export function closeToast(id: number): void {
  const gone = toasts.items.filter((item) => item.id === id)

  if (!gone.length) {
    return
  }

  dropTimer(id)
  toasts.items = toasts.items.filter((item) => item.id !== id)
  emitToasts()

  gone[0].onClose?.()
}

export function toast(options: string | ToastOptions): number {
  const id = ++toasts.id
  const item: ToastItem = {
    duration: TOAST_DURATION,
    id,
    tone: 'neutral',
    ...(typeof options === 'string' ? { title: options } : options)
  }
  const all = toasts.items.concat(item)

  toasts.items = all.slice(-TOAST_LIMIT)
  emitToasts()

  for (const old of all.slice(0, -TOAST_LIMIT)) {
    dropTimer(old.id)
    old.onClose?.()
  }

  if (item.duration !== Infinity) {
    const timer: ToastTimer = { left: item.duration, startedAt: 0 }

    timers.set(id, timer)

    if (!isHeld) {
      startTimer(id, timer)
    }
  }

  return id
}
