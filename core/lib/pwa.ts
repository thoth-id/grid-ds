export interface PwaPushOptions {
  serviceWorkerUrl?: string
  vapidPublicKey: string
}

export type PwaPlatform = 'ios' | 'android' | 'desktop'

export type PwaInstallOutcome = 'accepted' | 'dismissed' | 'unavailable'

export type PwaPermission = NotificationPermission | 'unsupported'

export interface PwaPushSubscription {
  endpoint: string
  expirationTime?: number | null
  keys?: { p256dh: string; auth: string }
}

interface PwaInstallEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: PwaInstallEvent
  }
}

let pwaDeferred: PwaInstallEvent | null = null
let pwaListening = false
let pwaSubs: (() => void)[] = []

function pwaWin(): (Window & typeof globalThis) | null {
  return typeof window !== 'undefined' ? window : null
}

function pwaEmit(): void {
  for (const subscriber of pwaSubs.slice()) {
    subscriber()
  }
}

function pwaMatches(win: Window, query: string): boolean {
  return Boolean(win.matchMedia && win.matchMedia(query).matches)
}

export function pwaSubscribe(subscriber: () => void): () => void {
  pwaSubs.push(subscriber)

  function unsubscribe(): void {
    pwaSubs = pwaSubs.filter((other) => other !== subscriber)
  }

  return unsubscribe
}

function pwaB64(key: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - key.length % 4) % 4)
  const raw = atob((key + padding).replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = new Uint8Array(raw.length)

  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i)
  }

  return bytes
}

function pwaWhenReady(url?: string): Promise<ServiceWorkerRegistration> {
  const worker = navigator.serviceWorker

  return worker
    .getRegistration()
    .then((registration) => registration || pwa.registerServiceWorker(url))
    .then(() => worker.ready)
}

export const pwa = {
  // Call once at app start: the browser fires beforeinstallprompt early and only once.
  init(): void {
    const win = pwaWin()

    if (!win || pwaListening) {
      return
    }

    pwaListening = true

    function onInstallPrompt(event: PwaInstallEvent): void {
      event.preventDefault()
      pwaDeferred = event
      pwaEmit()
    }

    function onInstalled(): void {
      pwaDeferred = null
      pwaEmit()
    }

    win.addEventListener('beforeinstallprompt', onInstallPrompt)
    win.addEventListener('appinstalled', onInstalled)
  },
  isStandalone(): boolean {
    const win = pwaWin()

    if (!win) {
      return false
    }

    const isStandalone = pwaMatches(win, '(display-mode: standalone)')
    const isFullscreen = pwaMatches(win, '(display-mode: fullscreen)')
    const isIosStandalone = 'standalone' in win.navigator && win.navigator.standalone === true

    return isStandalone || isFullscreen || isIosStandalone
  },
  platform(): PwaPlatform {
    const win = pwaWin()

    if (!win) {
      return 'desktop'
    }

    const nav = win.navigator
    const userAgent = nav.userAgent || ''
    const isIosAgent = /iPhone|iPad|iPod/.test(userAgent)
    const isIpadOs = nav.platform === 'MacIntel' && nav.maxTouchPoints > 1

    if (isIosAgent || isIpadOs) {
      return 'ios'
    }

    if (/Android/i.test(userAgent)) {
      return 'android'
    }

    return 'desktop'
  },
  canPromptInstall(): boolean {
    return Boolean(pwaDeferred)
  },
  // Resolves 'accepted', 'dismissed' or 'unavailable'. The event works once, so it is dropped after use.
  promptInstall(): Promise<PwaInstallOutcome> {
    const event = pwaDeferred

    if (!event) {
      return Promise.resolve('unavailable')
    }

    pwaDeferred = null
    pwaEmit()

    return Promise.resolve(event.prompt())
      .then(() => event.userChoice)
      .then((choice) => (choice && choice.outcome) || 'dismissed')
  },
  notificationsSupported(): boolean {
    const win = pwaWin()

    if (!win) {
      return false
    }

    return 'Notification' in win
  },
  notificationPermission(): PwaPermission {
    const win = pwaWin()

    if (win && 'Notification' in win) {
      return win.Notification.permission
    }

    return 'unsupported'
  },
  // Call it straight from a click handler: browsers ignore the request without a user gesture.
  requestNotifications(): Promise<PwaPermission> {
    const win = pwaWin()

    if (!win || !('Notification' in win)) {
      return Promise.resolve('unsupported')
    }

    return new Promise((resolve) => {
      const request = win.Notification.requestPermission(resolve)

      if (request && typeof request.then === 'function') {
        request.then(resolve)
      }
    })
  },
  registerServiceWorker(url?: string, options?: RegistrationOptions): Promise<ServiceWorkerRegistration | null> {
    const win = pwaWin()

    if (!win || !win.navigator.serviceWorker) {
      return Promise.resolve(null)
    }

    return win.navigator.serviceWorker.register(url || '/sw.js', options)
  },
  subscribePush(options: PwaPushOptions): Promise<PwaPushSubscription> {
    const win = pwaWin()

    if (!win || !win.navigator.serviceWorker || !('PushManager' in win)) {
      return Promise.reject(new Error('Push is not supported in this browser'))
    }

    if (!options || !options.vapidPublicKey) {
      return Promise.reject(new Error('vapidPublicKey is required'))
    }

    return pwaWhenReady(options.serviceWorkerUrl)
      .then((registration) => {
        return registration.pushManager.getSubscription().then((subscription) => {
          if (subscription) {
            return subscription
          }

          const applicationServerKey = pwaB64(options.vapidPublicKey)

          return registration.pushManager.subscribe({
            applicationServerKey,
            userVisibleOnly: true
          })
        })
      })
      .then((subscription) => subscription.toJSON() as PwaPushSubscription)
  },
  // Resolves the removed subscription (so the app can delete it on the server) or null.
  unsubscribePush(): Promise<PwaPushSubscription | null> {
    const win = pwaWin()

    if (!win || !win.navigator.serviceWorker) {
      return Promise.resolve(null)
    }

    return win.navigator.serviceWorker
      .getRegistration()
      .then((registration) => {
        return registration ? registration.pushManager.getSubscription() : null
      })
      .then((subscription) => {
        if (!subscription) {
          return null
        }

        const json = subscription.toJSON() as PwaPushSubscription

        return subscription.unsubscribe().then(() => json)
      })
  },
  showNotification(title: string, options?: NotificationOptions): Promise<boolean> {
    const win = pwaWin()

    if (!win || !('Notification' in win) || win.Notification.permission !== 'granted') {
      return Promise.resolve(false)
    }

    const worker = win.navigator.serviceWorker
    const viaWorker = worker ? worker.getRegistration() : Promise.resolve(null)

    return viaWorker.then((registration) => {
      if (registration) {
        return registration.showNotification(title, options).then(() => true)
      }

      new win.Notification(title, options)

      return true
    })
  }
}

export function pwaRecall(key: string, days: number): boolean {
  try {
    const at = Number(localStorage.getItem(key))

    return Boolean(at) && Date.now() - at < days * 864e5
  } catch {
    return false
  }
}

export function pwaRemember(key: string): void {
  try {
    localStorage.setItem(key, String(Date.now()))
  } catch {
    // storage blocked: shown again next visit
  }
}
