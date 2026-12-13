export interface AgendaProps {
  events?: ScheduleEvent[];
  /** Only list events from this day on. */
  date?: ScheduleDate;
  /** With date, only list this many days. */
  days?: number;
  /** Names for resourceId. */
  resources?: ScheduleResource[];
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number;
  onLoadMore?: () => void;
  onOpen?: (event: ScheduleEvent) => void;
  now?: ScheduleDate;
  label?: string;
  locale?: string;
  className?: string;
}
export declare function Agenda(props: AgendaProps): React.ReactElement;
