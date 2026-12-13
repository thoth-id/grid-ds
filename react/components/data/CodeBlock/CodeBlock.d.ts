export interface CodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  lineNumbers?: boolean;
  copy?: boolean;
  className?: string;
}
export declare function CodeBlock(props: CodeBlockProps): React.ReactElement;
