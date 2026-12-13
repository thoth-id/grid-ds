export interface ToolbarProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: React.ReactNode;
}
export declare function Toolbar(props: ToolbarProps): React.ReactElement;
