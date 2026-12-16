import { cx } from '../../../core/lib/utils'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { h, useEffect, useId, useRef } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface AccordionItem {
  content: ReactNode
  disabled?: boolean
  title: ReactNode
  value: string
}

export interface AccordionBaseProps {
  className?: string
  items: AccordionItem[]
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  defaultValue?: string[]
  type: 'multiple'
  value?: string[]
  onChange?: (value: string[]) => void
}

export interface AccordionSingleProps extends AccordionBaseProps {
  defaultValue?: string | null
  type?: 'single'
  value?: string | null
  onChange?: (value: string | null) => void
}

export type AccordionProps = AccordionMultipleProps | AccordionSingleProps

interface AccordionPanelProps {
  children?: ReactNode
  id: string
  labelledBy: string
  open: boolean
}

function Accordion(props: AccordionProps): ReactElement {
  const {
    className,
    defaultValue,
    items: itemsProp,
    type,
    value: valueProp
  } = props
  const items = itemsProp || []
  const isMultiple = type === 'multiple'
  const autoId = useId()
  const [value, setValue] = useControlled<string | string[] | null>(
    valueProp,
    defaultValue ?? (isMultiple ? [] : null)
  )

  function isOpen(itemValue: string): boolean {
    if (isMultiple) {
      const current = Array.isArray(value) ? value : []

      return current.indexOf(itemValue) >= 0
    }

    return value === itemValue
  }

  function onToggle(itemValue: string): void {
    if (props.type === 'multiple') {
      const current = Array.isArray(value) ? value : []
      const next = isOpen(itemValue)
        ? current.filter((entry) => entry !== itemValue)
        : current.concat(itemValue)

      setValue(next)
      props.onChange?.(next)

      return
    }

    const next = isOpen(itemValue) ? null : itemValue

    setValue(next)
    props.onChange?.(next)
  }

  return h('div', { className: cx('gds-accordion', className) },
    items.map((item) => {
      const open = isOpen(item.value)
      const id = autoId + item.value

      return h('div', {
        key: item.value,
        className: cx('gds-acc-item', open && 'is-open')
      },
        h('h3', { className: 'gds-acc-h' },
          h('button', {
            'aria-controls': id + 'p',
            'aria-expanded': open,
            className: 'gds-acc-trigger',
            disabled: item.disabled,
            id: id + 'b',
            type: 'button',
            onClick: () => onToggle(item.value)
          },
            h('span', null, item.title),
            h(Icon, {
              className: 'gds-acc-icon',
              name: 'caret'
            })
          )
        ),
        h(AccordionPanel, {
          id: id + 'p',
          labelledBy: id + 'b',
          open
        }, item.content)
      )
    })
  )
}

function AccordionPanel(props: AccordionPanelProps): ReactElement {
  const {
    children,
    id,
    labelledBy,
    open
  } = props
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.inert = !open
    }
  }, [open])

  return h('div', {
    ref: panelRef,
    'aria-labelledby': labelledBy,
    className: 'gds-acc-panel',
    id,
    role: 'region'
  },
    h('div', { className: 'gds-acc-inner' },
      h('div', { className: 'gds-acc-content' }, children)
    )
  )
}

export { Accordion }
