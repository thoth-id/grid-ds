import { Input, SegmentedControl } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

export interface ControlRowProps {
  disabled?: boolean
  name: string
  options?: readonly unknown[]
  type: 'segmented' | 'select' | 'switch' | 'text'
  value: boolean | string
  onValueChange: (value: boolean | string) => void
}

export function ControlRow(props: ControlRowProps): ReactElement {
  const {
    disabled,
    name,
    options = [],
    type,
    value,
    onValueChange
  } = props
  const isWide = type === 'select' || type === 'text'
  const items = options.map((option) => {
    const text = String(option)

    return {
      label: text === 'unset' ? 'not set' : text,
      value: text
    }
  })

  function renderField(): ReactElement {
    if (type === 'switch') {
      return (
        <Input.Switch
          aria-label={name}
          disabled={disabled}
          value={value === true}
          onValueChange={onValueChange}
        />
      )
    }

    if (type === 'text') {
      return (
        <Input
          aria-label={name}
          size={'sm'}
          value={String(value)}
          onValueChange={onValueChange}
        />
      )
    }

    if (type === 'segmented') {
      return (
        <SegmentedControl
          items={items}
          label={name}
          value={String(value)}
          onValueChange={onValueChange}
        />
      )
    }

    return (
      <Input.Select
        aria-label={name}
        options={items}
        size={'sm'}
        value={String(value)}
        onValueChange={(next) => onValueChange(next ?? '')}
      />
    )
  }

  return (
    <div className={'control'}>
      <span
        className={'control-name'}
        title={name}
      >
        {name}
      </span>
      <div className={isWide ? 'control-field control-field--wide' : 'control-field'}>
        {renderField()}
      </div>
    </div>
  )
}
