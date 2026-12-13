export interface CalendarProps { value?: string; defaultValue?: string; onChange?: (value: string) => void; /** Defaults to the GridProvider locale. */ locale?: string; weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6; min?: string; max?: string; className?: string }
export declare function Calendar(props: CalendarProps): React.ReactElement;
