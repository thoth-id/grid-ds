export interface ToastOptions { title: React.ReactNode; description?: React.ReactNode; tone?: Tone; action?: { label: string; onClick: () => void }; duration?: number; /** Called once when the toast closes: by the user, the timeout, `toast.dismiss` or when a newer toast pushes it out */ onDismiss?: () => void }
/** Shows a toast and returns its id */
export declare function toast(options: string | ToastOptions): number;
export declare namespace toast {
  /** Closes the toast with this id; does nothing when it is already closed */
  function dismiss(id: number): void;
}
export declare function Toaster(): React.ReactElement;
