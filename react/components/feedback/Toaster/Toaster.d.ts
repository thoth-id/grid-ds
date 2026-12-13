export interface ToastOptions { title: React.ReactNode; description?: React.ReactNode; tone?: Tone; action?: { label: string; onClick: () => void }; duration?: number }
export declare function toast(options: string | ToastOptions): number;
export declare function Toaster(): React.ReactElement;
