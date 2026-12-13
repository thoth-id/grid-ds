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
