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

export interface InstallPromptProps {
  name?: string;
  variant?: 'card' | 'sheet';
  dismissDays?: number;
  storageKey?: string;
  platform?: PwaPlatform;
  demo?: boolean;
  onInstall?: (outcome: PwaInstallOutcome) => void;
  onDismiss?: () => void;
  className?: string;
}
export declare function InstallPrompt(props: InstallPromptProps): React.ReactElement | null;

export interface NotificationPromptProps {
  title?: string;
  description?: string;
  vapidPublicKey?: string;
  serviceWorkerUrl?: string;
  state?: 'default' | 'granted' | 'denied' | 'unsupported' | 'needs-install';
  platform?: PwaPlatform;
  dismissDays?: number;
  storageKey?: string;
  onPermission?: (permission: PwaPermission) => void;
  onSubscribe?: (subscription: PwaPushSubscription) => void;
  onError?: (error: unknown) => void;
  className?: string;
}
export declare function NotificationPrompt(props: NotificationPromptProps): React.ReactElement | null;
