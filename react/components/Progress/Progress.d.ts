export interface ProgressProps { value?: number; label?: string; tone?: Exclude<Tone, 'neutral'>; className?: string }
export declare function Progress(props: ProgressProps): React.ReactElement;
