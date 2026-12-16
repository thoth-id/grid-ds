import { cx } from '../../../../core/src/utils'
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
  onValueChange?: (value: string[]) => void
}

export interface AccordionSingleProps extends AccordionBaseProps {
  defaultValue?: string | null
  type?: 'single'
  value?: string | null
  onValueChange?: (value: string | null) => void
}

export type AccordionProps = AccordionMultipleProps | AccordionSingleProps

interface AccordionPanelProps {
  children?: ReactNode
  id: string
  labelledBy: string
  isOpen: boolean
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
  const fallback = isMultiple ? [] : null
  const [value, setValue] = useControlled<string | string[] | null>(
    valueProp,
    defaultValue ?? fallback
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
      let next = current.concat(itemValue)

      if (isOpen(itemValue)) {
        next = current.filter((entry) => entry !== itemValue)
      }

      setValue(next)
      props.onValueChange?.(next)

      return
    }

    const next = isOpen(itemValue) ? null : itemValue

    setValue(next)
    props.onValueChange?.(next)
  }

  return h('div', { className: cx('gds-accordion', className) },
    items.map((item) => {
      const isItemOpen = isOpen(item.value)
      const id = autoId + item.value

      return h('div', {
        key: item.value,
        className: cx('gds-acc-item', isItemOpen && 'is-open')
      },
        h('h3', { className: 'gds-acc-h' },
          h('button', {
            'aria-controls': id + 'p',
            'aria-expanded': isItemOpen,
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
          isOpen: isItemOpen,
          labelledBy: id + 'b'
        },
          item.content
        )
      )
    })
  )
}

function AccordionPanel(props: AccordionPanelProps): ReactElement {
  const {
    children,
    id,
    isOpen,
    labelledBy
  } = props
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.inert = !isOpen
    }
  }, [isOpen])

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
