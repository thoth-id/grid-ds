/** `title` and `description` are React nodes in the components: core does not depend on React, so the node type is a parameter. */
export interface ToastOptions<N = unknown> {
  title: N;
  description?: N;
  tone?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
  /** Called once when the toast closes: by the user, the timeout, `dismissToast` or when a newer toast pushes it out */
  onDismiss?: () => void;
}

export interface ToastItem<N = unknown> extends ToastOptions<N> {
  id: number;
  tone: string;
  duration: number;
}

export const toasts: { items: ToastItem[]; subs: ((items: ToastItem[]) => void)[]; id: number } = { items: [], subs: [], id: 0 };

function emitToasts(): void { toasts.subs.forEach((f) => { f(toasts.items.slice()); }); }

export function dismissToast(id: number): void {
  const gone = toasts.items.filter((t) => t.id === id);
  if (!gone.length) return;
  toasts.items = toasts.items.filter((t) => t.id !== id);
  emitToasts();
  if (gone[0].onDismiss) gone[0].onDismiss();
}

export function toast(t: string | ToastOptions): number {
  const id = ++toasts.id;
  const item: ToastItem = { id, tone: 'neutral', duration: 5000, ...(typeof t === 'string' ? { title: t } : t) };
  const all = toasts.items.concat(item);
  toasts.items = all.slice(-3);
  emitToasts();
  all.slice(0, -3).forEach((old) => { if (old.onDismiss) old.onDismiss(); });
  if (item.duration !== Infinity) setTimeout(() => { dismissToast(id); }, item.duration);
  return id;
}
