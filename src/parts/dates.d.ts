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
export interface DateRangePickerProps extends FieldProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange) => void;
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  min?: string;
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function DateRangePicker(props: DateRangePickerProps): React.ReactElement;

export interface StepperStep {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Marks the step as failed. */
  error?: boolean;
}
export interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
  label?: string;
  className?: string;
}
export declare function Stepper(props: StepperProps): React.ReactElement;
