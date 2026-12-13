export type InputDateProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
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
export declare const InputDate: React.ForwardRefExoticComponent<InputDateProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Date: typeof InputDate }
