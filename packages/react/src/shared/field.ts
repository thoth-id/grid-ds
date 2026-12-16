import { cx } from '../../../core/src/utils'
import { h } from './react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

/** The texts around a control */
interface FieldTexts {
  error?: ReactNode
  hint?: ReactNode
  label?: ReactNode
}

interface FieldProps extends FieldTexts {
  children?: ReactNode
  className?: string
  id?: string
  style?: CSSProperties
}

function Field(props: FieldProps): ReactElement {
  const {
    children,
    className,
    error,
    hint,
    id,
    label,
    style
  } = props
  const description = error || hint

  return h('div', {
    className: cx('gds-field', error && 'is-invalid', className),
    style
  },
    label && h('label', {
      className: 'gds-label',
      htmlFor: id,
      id: id && id + '-label'
    },
      label
    ),
    children,
    description && h('div', {
      className: error ? 'gds-error' : 'gds-hint',
      id: id + '-d'
    },
      description
    )
  )
}

export type { FieldProps, FieldTexts }
export { Field }
