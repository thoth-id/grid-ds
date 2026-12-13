export interface ChoiceOption extends SelectOption { description?: React.ReactNode }
export type ChoiceCardsProps = {
  options: ChoiceOption[];
  label?: React.ReactNode;
  name?: string;
  minWidth?: number;
  className?: string;
} & (
  | { type?: 'radio'; value?: string; defaultValue?: string; onChange?: (value: string) => void }
  | { type: 'checkbox'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);
export declare function ChoiceCards(props: ChoiceCardsProps): React.ReactElement;
