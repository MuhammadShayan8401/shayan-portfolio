import { useSyncExternalStore } from 'react'

// Subscribe a React component to one of the game's signals.
export function useSignal(sig) {
  return useSyncExternalStore(sig.subscribe, sig, sig)
}
