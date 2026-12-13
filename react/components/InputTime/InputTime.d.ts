export type InputTimeProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** 24-hour HH:mm */
  min?: string;
  /** 24-hour HH:mm */
  max?: string;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  defaultOpen?: boolean;
}>;
export declare const InputTime: React.ForwardRefExoticComponent<InputTimeProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Time: typeof InputTime }
