export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'>, FieldProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}
export declare function Input(props: InputProps): React.ReactElement;
