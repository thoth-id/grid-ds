export interface AccordionItem { value: string; title: React.ReactNode; content: React.ReactNode; disabled?: boolean }
export type AccordionProps = { items: AccordionItem[]; className?: string } & (
  | { type?: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);
export declare function Accordion(props: AccordionProps): React.ReactElement;
