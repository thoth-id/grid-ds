export interface CalendarProps { value?: string; defaultValue?: string; onChange?: (value: string) => void; /** Defaults to the GridProvider locale. */ locale?: string; weekStart?: DatePickerProps['weekStart']; min?: string; max?: string; className?: string }
export declare function Calendar(props: CalendarProps): React.ReactElement;
