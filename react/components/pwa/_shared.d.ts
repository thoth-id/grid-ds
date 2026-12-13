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
export declare const pwa: {
  init(): void;
  isStandalone(): boolean;
  platform(): PwaPlatform;
  canPromptInstall(): boolean;
  promptInstall(): Promise<PwaInstallOutcome>;
  notificationsSupported(): boolean;
  notificationPermission(): PwaPermission;
  requestNotifications(): Promise<PwaPermission>;
  registerServiceWorker(url?: string, options?: RegistrationOptions): Promise<ServiceWorkerRegistration | null>;
  subscribePush(options: PwaPushOptions): Promise<PwaPushSubscription>;
  unsubscribePush(): Promise<PwaPushSubscription | null>;
  showNotification(title: string, options?: NotificationOptions): Promise<boolean>;
};
