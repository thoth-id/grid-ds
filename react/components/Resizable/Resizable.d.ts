export interface ResizablePanelProps {
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size in percent (default 10). */
  minSize?: number;
  /** Largest size in percent (default 100). */
  maxSize?: number;
  /** Names the handle after this panel for screen readers. */
  label?: string;
  className?: string;
  children?: React.ReactNode;
}
export declare function ResizablePanel(props: ResizablePanelProps): React.ReactElement;

export interface ResizableProps {
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  defaultSizes?: number[];
  onLayout?: (sizes: number[]) => void;
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
export declare function Resizable(props: ResizableProps): React.ReactElement;
