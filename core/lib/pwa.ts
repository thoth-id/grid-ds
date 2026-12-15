export interface PwaPushOptions {
  vapidPublicKey: string;
  serviceWorkerUrl?: string;
}
export type PwaPlatform = 'ios' | 'android' | 'desktop';
export type PwaInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';
export type PwaPermission = NotificationPermission | 'unsupported';
export interface PwaPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys?: { p256dh: string; auth: string };
}

interface PwaInstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap { beforeinstallprompt: PwaInstallEvent }
}

let pwaDeferred: PwaInstallEvent | null = null, pwaListening = false, pwaSubs: (() => void)[] = [];

function pwaWin(): (Window & typeof globalThis) | null { return typeof window !== 'undefined' ? window : null; }

function pwaEmit(): void { pwaSubs.slice().forEach((f) => { f(); }); }

export function pwaSubscribe(f: () => void): () => void {
  pwaSubs.push(f);
  return () => { pwaSubs = pwaSubs.filter((x) => x !== f); };
}

function pwaB64(key: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - key.length % 4) % 4);
  const raw = atob((key + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function pwaWhenReady(url?: string): Promise<ServiceWorkerRegistration> {
  const sw = navigator.serviceWorker;
  return sw.getRegistration().then((r) => r || pwa.registerServiceWorker(url)).then(() => sw.ready);
}

export const pwa = {
  // Call once at app start: the browser fires beforeinstallprompt early and only once.
  init(): void {
    const w = pwaWin();
    if (!w || pwaListening) return;
    pwaListening = true;
    w.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      pwaDeferred = e;
      pwaEmit();
    });
    w.addEventListener('appinstalled', () => { pwaDeferred = null; pwaEmit(); });
  },
  isStandalone(): boolean {
    const w = pwaWin();
    if (!w) return false;
    const mq = (q: string) => !!(w.matchMedia && w.matchMedia(q).matches);
    return mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || ('standalone' in w.navigator && w.navigator.standalone === true);
  },
  platform(): PwaPlatform {
    const w = pwaWin();
    if (!w) return 'desktop';
    const n = w.navigator, ua = n.userAgent || '';
    if (/iPhone|iPad|iPod/.test(ua) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'desktop';
  },
  canPromptInstall(): boolean { return !!pwaDeferred; },
  // Resolves 'accepted', 'dismissed' or 'unavailable'. The event works once, so it is dropped after use.
  promptInstall(): Promise<PwaInstallOutcome> {
    const e = pwaDeferred;
    if (!e) return Promise.resolve('unavailable');
    pwaDeferred = null;
    pwaEmit();
    return Promise.resolve(e.prompt()).then(() => e.userChoice).then((c) => (c && c.outcome) || 'dismissed');
  },
  notificationsSupported(): boolean {
    const w = pwaWin();
    return !!w && 'Notification' in w;
  },
  notificationPermission(): PwaPermission {
    const w = pwaWin();
    return w && 'Notification' in w ? w.Notification.permission : 'unsupported';
  },
  // Call it straight from a click handler: browsers ignore the request without a user gesture.
  requestNotifications(): Promise<PwaPermission> {
    const w = pwaWin();
    if (!w || !('Notification' in w)) return Promise.resolve('unsupported');
    return new Promise((resolve) => {
      const r = w.Notification.requestPermission(resolve);
      if (r && typeof r.then === 'function') r.then(resolve);
    });
  },
  registerServiceWorker(url?: string, options?: RegistrationOptions): Promise<ServiceWorkerRegistration | null> {
    const w = pwaWin();
    if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
    return w.navigator.serviceWorker.register(url || '/sw.js', options);
  },
  subscribePush(opts: PwaPushOptions): Promise<PwaPushSubscription> {
    const w = pwaWin();
    if (!w || !w.navigator.serviceWorker || !('PushManager' in w)) return Promise.reject(new Error('Push is not supported in this browser'));
    if (!opts || !opts.vapidPublicKey) return Promise.reject(new Error('vapidPublicKey is required'));
    return pwaWhenReady(opts.serviceWorkerUrl).then((reg) => {
      return reg.pushManager.getSubscription().then((sub) => {
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pwaB64(opts.vapidPublicKey) });
      });
    }).then((sub) => sub.toJSON() as PwaPushSubscription);
  },
  // Resolves the removed subscription (so the app can delete it on the server) or null.
  unsubscribePush(): Promise<PwaPushSubscription | null> {
    const w = pwaWin();
    if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
    return w.navigator.serviceWorker.getRegistration().then((reg) => {
      return reg ? reg.pushManager.getSubscription() : null;
    }).then((sub) => {
      if (!sub) return null;
      const json = sub.toJSON() as PwaPushSubscription;
      return sub.unsubscribe().then(() => json);
    });
  },
  showNotification(title: string, options?: NotificationOptions): Promise<boolean> {
    const w = pwaWin();
    if (!w || !('Notification' in w) || w.Notification.permission !== 'granted') return Promise.resolve(false);
    const sw = w.navigator.serviceWorker;
    const viaWorker = sw ? sw.getRegistration() : Promise.resolve(null);
    return viaWorker.then((reg) => {
      if (reg) return reg.showNotification(title, options).then(() => true);
      new w.Notification(title, options);
      return true;
    });
  }
};

export function pwaRecall(key: string, days: number): boolean {
  try {
    const at = Number(localStorage.getItem(key));
    return !!at && Date.now() - at < days * 864e5;
  } catch (e) { return false; }
}

export function pwaRemember(key: string): void {
  try { localStorage.setItem(key, String(Date.now())); } catch (e) { /* storage blocked: shown again next visit */ }
}
