export interface GridProviderProps {
  /** Overrides for built-in texts. Missing keys fall back to English. Use Grid.strings.ptBR for Brazilian Portuguese. */
  strings?: Partial<GridStrings>;
  /** BCP 47 tag used by date, number and chart components that have no locale prop of their own, e.g. 'pt-BR'. */
  locale?: string;
  children?: React.ReactNode;
}
export declare function GridProvider(props: GridProviderProps): React.ReactElement;
