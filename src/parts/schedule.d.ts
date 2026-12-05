/** Local date and time: a Date, 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm'. */
export type ScheduleDate = Date | string;
export interface ScheduleEvent {
  id: RowId;
  title: string;
  /** Local start. */
  start: ScheduleDate;
  /** Local end. Defaults to start. For an all-day event, the last day it covers. */
  end?: ScheduleDate;
  allDay?: boolean;
  /** neutral is confirmed, warning is pending, danger is cancelled (struck through). */
  tone?: Tone;
  /** Text for the status Badge in Agenda and for screen readers. Defaults to a text for the tone. */
  status?: string;
  /** Shown under the title in tall events and in Agenda. */
  location?: string;
  /** Column in DayView, row detail in Agenda. */
  resourceId?: RowId;
}
export interface ScheduleResource {
  id: RowId;
  name: string;
  /** Second line under the name, such as a specialty or room. */
  sub?: string;
}
export interface ScheduleChange {
  /** Local 'YYYY-MM-DDTHH:mm'. */
  start: string;
  end: string;
  resourceId?: RowId;
}
export interface ScheduleGridProps {
  events?: ScheduleEvent[];
  /** Any day of the week or day shown. */
  date?: ScheduleDate;
  /** First visible hour. Default 8. */
  startHour?: number;
  /** Hour where the grid ends, up to 24. Default 18. */
  endHour?: number;
  /** Minutes per slot: 15, 30 or 60. Events snap to it. Default 30. */
  slot?: 15 | 30 | 60;
  /** Hours outside workStart and workEnd are shaded. */
  workStart?: number;
  workEnd?: number;
  /** Weekdays (0 = Sunday) that are working days. Others are shaded. */
  workDays?: number[];
  /** Current time for the line. Defaults to the clock, refreshed every minute. */
  now?: ScheduleDate;
  /** Click on an empty slot. resourceId is the DayView column. */
  onSlotClick?: (start: string, resourceId?: RowId) => void;
  /** Drag over empty slots. */
  onCreate?: (start: string, end: string, resourceId?: RowId) => void;
  /** An event was dragged or resized. Update `events` to keep it. */
  onChange?: (event: ScheduleEvent, change: ScheduleChange) => void;
  /** Click or Enter on an event. */
  onOpen?: (event: ScheduleEvent) => void;
  renderEvent?: (event: ScheduleEvent) => React.ReactNode;
  /** Turns dragging, resizing and slot clicks off. Events can still be opened. */
  readOnly?: boolean;
  /** Always show the all-day row. It also shows when an event needs it. */
  allDayRow?: boolean;
  /** Maximum height in px; the grid scrolls and the header stays. */
  height?: number;
  /** Accessible name of the grid. */
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  className?: string;
}
export interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}
export declare function WeekView(props: WeekViewProps): React.ReactElement;
export interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}
export declare function DayView(props: DayViewProps): React.ReactElement;
export interface MonthViewProps {
  events?: ScheduleEvent[];
  /** Any day of the month shown. */
  date?: ScheduleDate;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number;
  now?: ScheduleDate;
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void;
  onOpen?: (event: ScheduleEvent) => void;
  label?: string;
  locale?: string;
  className?: string;
}
export declare function MonthView(props: MonthViewProps): React.ReactElement;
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
export type ScheduleViewName = 'day' | 'week' | 'month' | 'agenda';
export interface ScheduleToolbarProps {
  view?: ScheduleViewName;
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate;
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void;
  onViewChange?: (view: ScheduleViewName) => void;
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[];
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number;
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate;
  locale?: string;
  className?: string;
}
export declare function ScheduleToolbar(props: ScheduleToolbarProps): React.ReactElement;
