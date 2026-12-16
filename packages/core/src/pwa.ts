export interface PwaPushOptions {
  serviceWorkerUrl?: string
  vapidPublicKey: string
}

export type PwaPlatform =
  | 'android'
  | 'desktop'
  | 'ios'

export type PwaInstallOutcome =
  | 'accepted'
  | 'dismissed'
  | 'unavailable'

export type PwaPermission = NotificationPermission | 'unsupported'

export interface PwaPushKeys {
  auth: string
  p256dh: string
}

export interface PwaPushSubscription {
  endpoint: string
  expirationTime?: number | null
  keys?: PwaPushKeys
}

interface PwaInstallEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const PWA_DAY_MS = 864e5

let pwaDeferred: PwaInstallEvent | null = null
let pwaListening = false
let pwaSubscribers: (() => void)[] = []

function isPwaInstallEvent(event: Event): event is PwaInstallEvent {
  return 'prompt' in event && typeof event.prompt === 'function' && 'userChoice' in event
}

function getPwaWindow(): (Window & typeof globalThis) | null {
  return typeof window !== 'undefined' ? window : null
}

function pwaEmit(): void {
  for (const subscriber of pwaSubscribers.slice()) {
    subscriber()
  }
}

function isPwaMediaMatch(win: Window, query: string): boolean {
  return Boolean(win.matchMedia?.(query).matches)
}

export function pwaSubscribe(subscriber: () => void): () => void {
  pwaSubscribers.push(subscriber)

  function unsubscribe(): void {
    pwaSubscribers = pwaSubscribers.filter((other) => other !== subscriber)
  }

  return unsubscribe
}

function decodePwaBase64URL(key: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - key.length % 4) % 4)
  const raw = atob((key + padding).replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = new Uint8Array(raw.length)

  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i)
  }

  return bytes
}

function waitForPwaReady(url?: string): Promise<ServiceWorkerRegistration> {
  const worker = navigator.serviceWorker

  return worker
    .getRegistration()
    .then((registration) => registration || pwa.registerServiceWorker(url))
    .then(() => worker.ready)
}

export const pwa = {
  // Call once at app start: the browser fires beforeinstallprompt early and only once.
  init(): void {
    const win = getPwaWindow()

    if (!win || pwaListening) {
      return
    }

    pwaListening = true

    function onInstallPrompt(event: Event): void {
      if (!isPwaInstallEvent(event)) {
        return
      }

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
    const win = getPwaWindow()

    if (!win) {
      return false
    }

    const isStandalone = isPwaMediaMatch(win, '(display-mode: standalone)')
    const isFullscreen = isPwaMediaMatch(win, '(display-mode: fullscreen)')
    const isIosStandalone = 'standalone' in win.navigator && win.navigator.standalone === true

    return isStandalone || isFullscreen || isIosStandalone
  },
  platform(): PwaPlatform {
    const win = getPwaWindow()

    if (!win) {
      return 'desktop'
    }

    const browserNavigator = win.navigator
    const userAgent = browserNavigator.userAgent || ''
    const isIosAgent = /iPhone|iPad|iPod/.test(userAgent)
    const isIpadOs = browserNavigator.platform === 'MacIntel' && browserNavigator.maxTouchPoints > 1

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
      .then((choice) => choice?.outcome || 'dismissed')
  },
  notificationsSupported(): boolean {
    const win = getPwaWindow()

    if (!win) {
      return false
    }

    return 'Notification' in win
  },
  notificationPermission(): PwaPermission {
    const win = getPwaWindow()

    if (win && 'Notification' in win) {
      return win.Notification.permission
    }

    return 'unsupported'
  },
  // Call it straight from a click handler: browsers ignore the request without a user gesture.
  requestNotifications(): Promise<PwaPermission> {
    const win = getPwaWindow()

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
    const win = getPwaWindow()

    if (!win?.navigator.serviceWorker) {
      return Promise.resolve(null)
    }

    return win.navigator.serviceWorker.register(url || '/sw.js', options)
  },
  subscribePush(options: PwaPushOptions): Promise<PwaPushSubscription> {
    const win = getPwaWindow()

    if (!win?.navigator.serviceWorker || !('PushManager' in win)) {
      return Promise.reject(new Error('Push is not supported in this browser'))
    }

    if (!options?.vapidPublicKey) {
      return Promise.reject(new Error('vapidPublicKey is required'))
    }

    return waitForPwaReady(options.serviceWorkerUrl)
      .then((registration) => {
        return registration.pushManager.getSubscription().then((subscription) => {
          if (subscription) {
            return subscription
          }

          const applicationServerKey = decodePwaBase64URL(options.vapidPublicKey)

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
    const win = getPwaWindow()

    if (!win?.navigator.serviceWorker) {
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
    const win = getPwaWindow()

    const isUnsupported = !win || !('Notification' in win)

    if (isUnsupported || win.Notification.permission !== 'granted') {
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
    const savedAt = Number(localStorage.getItem(key))
    const hasSavedAt = Boolean(savedAt)
    const isRecent = Date.now() - savedAt < days * PWA_DAY_MS

    return hasSavedAt && isRecent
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
