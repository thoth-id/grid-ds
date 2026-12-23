export type Values<V> = Record<keyof V, boolean | string>

interface ControlBase<V, Name> {
  /** Listed under "Content" instead of "Props". */
  isContent?: boolean
  name: Name
  isDisabled?: (values: V) => boolean
}

// The tuples keep a union value in one piece, so its options may mix its members.
type ControlField<Value> = [Value] extends [boolean]
  ? { type: 'switch' }
  : {
    options: readonly Value[]
    type: 'segmented' | 'select'
  } | (string extends Value ? { type: 'text' } : never)

/** One control for one value, so a wrong name or option does not compile. */
export type Control<V> = {
  [Name in Extract<keyof V, string>]: ControlBase<V, Name> & ControlField<V[Name]>
}[Extract<keyof V, string>]

// The query holds only the values that differ from the first ones.
export function readValues<V extends Values<V>>(controls: Control<V>[], initial: V, query: string): V {
  const saved = new URLSearchParams(query)
  let values = initial

  for (const control of controls) {
    const text = saved.get(control.name)

    if (text === null) {
      continue
    }

    if (control.type === 'switch') {
      values = { ...values, [control.name]: text === 'true' }
    } else if (control.type === 'text') {
      values = { ...values, [control.name]: text }
    } else {
      const options: readonly unknown[] = control.options

      if (options.includes(text)) {
        values = { ...values, [control.name]: text }
      }
    }
  }

  return values
}

export function writeValues<V extends Values<V>>(controls: Control<V>[], initial: V, values: V): string {
  const changed = controls
    .filter((control) => values[control.name] !== initial[control.name])
    .map((control) => [control.name, String(values[control.name])])

  return new URLSearchParams(changed).toString()
}
