/** Control size shared by Button, Input, Avatar, Knob, Spinner, Transport, HoldButton and TilePicker */
export type Size =
  | 'sm'
  | 'md'
  | 'lg'

/** Colour meaning of an action: only `danger` for what cannot be undone */
export type ActionTone =
  | 'neutral'
  | 'danger'

export type Tone =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'

/** What `ref.current` gives on a component that opens and closes */
export interface OpenHandle {
  close: () => void
  open: () => void
}
