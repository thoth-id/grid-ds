export interface DateRange {
  /** ISO date, YYYY-MM-DD */
  start: string;
  /** ISO date, YYYY-MM-DD */
  end: string;
}
export interface DateRangePreset {
  label: string;
  value: DateRange | (() => DateRange);
}
export type InputDateRangeProps = InputBaseProps<DateRange | null, HTMLButtonElement, InputAffixProps & {
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;
export declare const InputDateRange: React.ForwardRefExoticComponent<InputDateRangeProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { DateRange: typeof InputDateRange }
