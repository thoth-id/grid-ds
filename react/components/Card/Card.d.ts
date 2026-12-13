export interface CardProps { title?: React.ReactNode; /** Heading level of the title, 2 to 6. Defaults to 3. */ headingLevel?: 2 | 3 | 4 | 5 | 6; description?: React.ReactNode; actions?: React.ReactNode; footer?: React.ReactNode; className?: string; children?: React.ReactNode }
export declare function Card(props: CardProps): React.ReactElement;
