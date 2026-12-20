// Minimal reactive primitives so the original Angular-signal based game logic can run unchanged in React.
type Listener = () => void

export interface Signal<T> {
  (): T
  set(value: T): void
  update(fn: (value: T) => T): void
  subscribe(listener: Listener): () => void
}

export function signal<T>(initial: T): Signal<T> {
  let value = initial
  const listeners = new Set<Listener>()
  const read = (() => value) as Signal<T>
  read.set = (next: T) => {
    if (Object.is(next, value)) return
    value = next
    listeners.forEach((l) => l())
  }
  read.update = (fn) => read.set(fn(value))
  read.subscribe = (l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }
  return read
}

// Evaluated lazily on every read; React components re-render from the underlying signals.
export const computed = <T>(fn: () => T) => fn
