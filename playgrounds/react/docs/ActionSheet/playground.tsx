import { ActionSheet, Button } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ActionSheetAction } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ActionSheetValues = {
  cancelLabel: string
  danger: boolean
  description: string
  icons: boolean
  title: string
}

const INITIAL: ActionSheetValues = {
  cancelLabel: '',
  danger: true,
  description: '',
  icons: true,
  title: 'Order 4807'
}

const FALLBACK_LABEL = 'Order actions'

function getActions(values: ActionSheetValues): ActionSheetAction[] {
  return [
    { label: 'Share order', icon: values.icons ? 'share' : undefined },
    { label: 'Repeat order', icon: values.icons ? 'replay' : undefined },
    {
      label: 'Cancel order',
      icon: values.icons ? 'delete' : undefined,
      tone: values.danger ? 'danger' : undefined
    }
  ]
}

function getCode(values: ActionSheetValues): string {
  const actions = getActions(values).map((action) => {
    const fields = [
      `label: '${action.label}'`,
      action.icon && `icon: '${action.icon}'`,
      action.tone && `tone: '${action.tone}'`
    ].filter((field) => typeof field === 'string')

    return `    { ${fields.join(', ')} }`
  })
  const props = [
    `actions={[\n${actions.join(',\n')}\n  ]}`,
    values.cancelLabel !== '' && formatAttribute('cancelLabel', values.cancelLabel),
    values.description !== '' && formatAttribute('description', values.description),
    values.title === ''
      ? formatAttribute('label', FALLBACK_LABEL)
      : formatAttribute('title', values.title)
  ].filter((prop) => typeof prop === 'string')

  return `import { ActionSheet, Button } from '@thoth-dev/grid-ds'

${formatTag('ActionSheet', props)}
  <ActionSheet.Trigger>
    <Button>Order options</Button>
  </ActionSheet.Trigger>
</ActionSheet>`
}

// Controlled, so that the sheet opens again when a value changes after it was closed.
function ActionSheetPreview(props: { values: ActionSheetValues }): ReactElement {
  const {
    values
  } = props
  const [isOpen, setOpen] = useState(true)

  useEffect(() => setOpen(true), [values])

  return (
    <ActionSheet
      actions={getActions(values)}
      cancelLabel={values.cancelLabel || undefined}
      description={values.description || undefined}
      label={values.title ? undefined : FALLBACK_LABEL}
      open={isOpen}
      title={values.title || undefined}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
    >
      <ActionSheet.Trigger>
        <Button>
          {'Order options'}
        </Button>
      </ActionSheet.Trigger>
    </ActionSheet>
  )
}

export const playground = definePlayground<ActionSheetValues>({
  controls: [
    { name: 'icons', type: 'switch' },
    { name: 'danger', type: 'switch' },
    { isContent: true, name: 'title', type: 'text' },
    { isContent: true, name: 'description', type: 'text' },
    { isContent: true, name: 'cancelLabel', type: 'text' }
  ],
  initial: INITIAL,
  isFramed: true,
  preview: ActionSheetPreview,
  code: getCode
})
