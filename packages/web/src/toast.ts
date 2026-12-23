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

export const toasts: ToastStore = {
  id: 0,
  items: [],
  subs: []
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
    old.onClose?.()
  }

  if (item.duration !== Infinity) {
    setTimeout(() => {
      closeToast(id)
    }, item.duration)
  }

  return id
}
