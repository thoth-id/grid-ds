export interface AlertProps { tone?: Tone; role?: 'alert' | 'status' | 'note' | null; title?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }
export declare function Alert(props: AlertProps): React.ReactElement;
