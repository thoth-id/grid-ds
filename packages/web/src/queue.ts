/** A list outside the component tree that a mounted component draws. `getItems` returns a new array after a change. */
export interface Queue<T> {
  add: (item: T) => void
  getItems: () => readonly T[]
  remove: (item: T) => void
  subscribe: (listener: () => void) => () => void
}

export function createQueue<T>(): Queue<T> {
  const listeners = new Set<() => void>()
  let items: readonly T[] = []

  function update(next: readonly T[]): void {
    items = next

    for (const listener of listeners) {
      listener()
    }
  }

  return {
    add(item: T): void {
      update([...items, item])
    },
    getItems(): readonly T[] {
      return items
    },
    remove(item: T): void {
      if (items.includes(item)) {
        update(items.filter((other) => other !== item))
      }
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    }
  }
}
