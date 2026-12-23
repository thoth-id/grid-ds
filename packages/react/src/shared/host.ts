import { useIsoLayoutEffect } from './hooks'
import { React, useState } from './react'

type HostListener = (isActive: boolean) => void

const hosts: HostListener[] = []

/** Whether a `GridProvider` above already draws the toasts and confirmations. */
const HostCtx = React.createContext(false)

function notifyHosts(): void {
  hosts.forEach((listener, index) => {
    listener(index === 0)
  })
}

/**
 * Providers side by side each have a host. Only the first one mounted draws, or everything would show twice.
 * It starts active, so that a dialog open from the first render finds the toasts and does not make them inert.
 */
function useActiveHost(): boolean {
  const [isActive, setActive] = useState(true)

  useIsoLayoutEffect(() => {
    hosts.push(setActive)
    notifyHosts()

    return () => {
      hosts.splice(hosts.indexOf(setActive), 1)
      notifyHosts()
    }
  }, [])

  return isActive
}

/** Runs `onMissing` when no `GridProvider` is mounted. It waits a tick, for calls made while the app mounts. */
function whenHostMissing(onMissing: () => void): void {
  setTimeout(() => {
    if (!hosts.length) {
      onMissing()
    }
  })
}

export { HostCtx, useActiveHost, whenHostMissing }
