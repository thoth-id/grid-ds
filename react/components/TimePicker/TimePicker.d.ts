export interface TimePickerProps extends FieldProps {
  /** 24-hour HH:MM */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function TimePicker(props: TimePickerProps): React.ReactElement;
