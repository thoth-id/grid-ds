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
