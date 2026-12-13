export interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}
export declare function DayView(props: DayViewProps): React.ReactElement;
