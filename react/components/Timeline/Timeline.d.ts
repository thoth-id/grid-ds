export interface TimelineItem {
  id?: RowId;
  title: React.ReactNode;
  description?: React.ReactNode;
  time?: string;
  dateTime?: string;
  icon?: IconName;
  status?: 'success' | 'warning' | 'danger' | 'current';
}
export interface TimelineProps {
  items: TimelineItem[];
  label?: string;
  compact?: boolean;
  limit?: number;
  className?: string;
}
export declare function Timeline(props: TimelineProps): React.ReactElement;
