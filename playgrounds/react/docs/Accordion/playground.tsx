import { Accordion } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { AccordionItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type AccordionValues = {
  disabled: boolean
  multiple: boolean
  open: boolean
}

function getItems(values: AccordionValues): AccordionItem[] {
  return [
    { content: 'On the first day of each month.', title: 'When am I charged?', value: 'billing' },
    { content: 'Yes. Your plan stays active until the period ends.', title: 'Can I cancel?', value: 'cancel' },
    {
      content: 'Within 14 days of the first payment.',
      disabled: values.disabled,
      title: 'Do you offer refunds?',
      value: 'refunds'
    }
  ]
}

function formatItem(item: AccordionItem): string {
  const disabled = item.disabled ? 'disabled: true, ' : ''

  return `  { content: '${String(item.content)}', ${disabled}title: '${String(item.title)}', value: '${item.value}' }`
}

function getCode(values: AccordionValues): string {
  const defaultValue = values.multiple ? "defaultValue={['billing']}" : 'defaultValue="billing"'
  const props = [
    values.open && defaultValue,
    'items={ITEMS}',
    values.multiple && 'type="multiple"'
  ].filter((prop) => typeof prop === 'string')

  return `import { Accordion } from '@thoth-dev/grid-ds'

const ITEMS = [
${getItems(values).map(formatItem).join(',\n')}
]

${formatTag('Accordion', props, true)}`
}

function AccordionPreview(props: { values: AccordionValues }): ReactElement {
  const {
    multiple,
    open
  } = props.values
  const items = getItems(props.values)
  // The open sections are uncontrolled, so a new start needs a new element.
  const key = `${multiple}-${open}`

  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      {multiple ? (
        <Accordion
          key={key}
          defaultValue={open ? ['billing'] : []}
          items={items}
          type={'multiple'}
        />
      ) : (
        <Accordion
          key={key}
          defaultValue={open ? 'billing' : null}
          items={items}
        />
      )}
    </div>
  )
}

export const playground = definePlayground<AccordionValues>({
  controls: [
    { name: 'multiple', type: 'switch' },
    { name: 'open', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    multiple: false,
    open: true
  },
  preview: AccordionPreview,
  code: getCode
})
