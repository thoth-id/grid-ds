import { Button, Confirm } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ConfirmProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ConfirmValues = Required<Pick<ConfirmProps, 'actionLabel' | 'cancelLabel' | 'destructive'>> & {
  description: string
  title: string
  width: '360' | '560' | 'unset'
}

const INITIAL: ConfirmValues = {
  actionLabel: 'Delete project',
  cancelLabel: 'Cancel',
  description: 'This removes Q4 report and its 12 files.',
  destructive: true,
  title: 'Delete project?',
  width: 'unset'
}

function getCode(values: ConfirmValues): string {
  const {
    actionLabel,
    cancelLabel
  } = values
  const props = [
    actionLabel && actionLabel !== 'Confirm' && formatAttribute('actionLabel', actionLabel),
    cancelLabel && cancelLabel !== 'Cancel' && formatAttribute('cancelLabel', cancelLabel),
    formatAttribute('description', values.description),
    values.destructive && 'destructive',
    formatAttribute('title', values.title),
    values.width !== 'unset' && `width={${values.width}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Button, Confirm } from '@thoth-dev/grid-ds'

${formatTag('Confirm', props)}
  <Confirm.Trigger>
    <Button>Open confirmation</Button>
  </Confirm.Trigger>
</Confirm>`
}

// Controlled, so that it opens again when a value changes after it was closed.
function ConfirmPreview(props: { values: ConfirmValues }): ReactElement {
  const {
    values
  } = props
  const [isOpen, setOpen] = useState(true)

  useEffect(() => setOpen(true), [values])

  return (
    <Confirm
      actionLabel={values.actionLabel}
      cancelLabel={values.cancelLabel}
      description={values.description}
      destructive={values.destructive}
      open={isOpen}
      title={values.title}
      width={values.width === 'unset' ? undefined : Number(values.width)}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
    >
      <Confirm.Trigger>
        <Button>
          {'Open confirmation'}
        </Button>
      </Confirm.Trigger>
    </Confirm>
  )
}

export const playground = definePlayground<ConfirmValues>({
  controls: [
    { name: 'destructive', type: 'switch' },
    { name: 'width', options: ['unset', '360', '560'], type: 'segmented' },
    { isContent: true, name: 'title', type: 'text' },
    { isContent: true, name: 'description', type: 'text' },
    { isContent: true, name: 'actionLabel', type: 'text' },
    { isContent: true, name: 'cancelLabel', type: 'text' }
  ],
  initial: INITIAL,
  isFramed: true,
  preview: ConfirmPreview,
  code: getCode
})
