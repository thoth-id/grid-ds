/** `title` and `description` are React nodes in the components: core does not depend on React, so the node type is a parameter. */
export interface ToastOptions<N = unknown> {
  action?: { label: string; onClick: () => void }
  description?: N
  duration?: number
  title: N
  tone?: string
  /** Called once when the toast closes: by the user, the timeout, `dismissToast` or when a newer toast pushes it out */
  onDismiss?: () => void
}

export interface ToastItem<N = unknown> extends ToastOptions<N> {
  duration: number
  id: number
  tone: string
}

export const toasts: { items: ToastItem[]; subs: ((items: ToastItem[]) => void)[]; id: number } = {
  id: 0,
  items: [],
  subs: []
}

function emitToasts(): void {
  for (const subscriber of toasts.subs) {
    subscriber(toasts.items.slice())
  }
}

export function dismissToast(id: number): void {
  const gone = toasts.items.filter((item) => item.id === id)

  if (!gone.length) {
    return
  }

  toasts.items = toasts.items.filter((item) => item.id !== id)
  emitToasts()

  if (gone[0].onDismiss) {
    gone[0].onDismiss()
  }
}

export function toast(options: string | ToastOptions): number {
  const id = ++toasts.id
  const item: ToastItem = {
    id,
    tone: 'neutral',
    duration: 5000,
    ...(typeof options === 'string' ? { title: options } : options)
  }
  const all = toasts.items.concat(item)

  toasts.items = all.slice(-3)
  emitToasts()

  for (const old of all.slice(0, -3)) {
    if (old.onDismiss) {
      old.onDismiss()
    }
  }

  if (item.duration !== Infinity) {
    setTimeout(() => {
      dismissToast(id)
    }, item.duration)
  }

  return id
}
