import { Button, Dialog } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatText } from '../../src/snippet'
import type { DialogProps, DialogSide } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type DialogValues = Required<Pick<DialogProps, 'dismissible' | 'showClose'>> & {
  description: string
  side: DialogSide | 'unset'
  title: string
}

const INITIAL: DialogValues = {
  description: 'This removes Q4 report and its 12 files.',
  dismissible: true,
  showClose: true,
  side: 'unset',
  title: 'Delete project?'
}

function getCode(values: DialogValues): string {
  const props = [
    !values.dismissible && 'dismissible={false}',
    !values.showClose && 'showClose={false}',
    values.side !== 'unset' && `side="${values.side}"`
  ].filter((prop) => typeof prop === 'string')

  return `import { Button, Dialog } from '@thoth-dev/grid-ds'

${formatTag('Dialog', props)}
  <Dialog.Trigger>
    <Button>Open dialog</Button>
  </Dialog.Trigger>
  <Dialog.Header>
    <Dialog.Title>${formatText(values.title)}</Dialog.Title>
  </Dialog.Header>
  <Dialog.Content>
    <Dialog.Description>${formatText(values.description)}</Dialog.Description>
  </Dialog.Content>
  <Dialog.Footer>
    {(close) => (
      <>
        <Button onClick={close}>Cancel</Button>
        <Button tone="danger" variant="primary" onClick={close}>
          Delete project
        </Button>
      </>
    )}
  </Dialog.Footer>
</Dialog>`
}

// Controlled, so that the dialog opens again when a value changes after it was closed.
function DialogPreview(props: { values: DialogValues }): ReactElement {
  const {
    values
  } = props
  const [isOpen, setOpen] = useState(true)

  useEffect(() => setOpen(true), [values])

  return (
    <Dialog
      dismissible={values.dismissible}
      open={isOpen}
      showClose={values.showClose}
      side={values.side === 'unset' ? undefined : values.side}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
    >
      <Dialog.Trigger>
        <Button>
          {'Open dialog'}
        </Button>
      </Dialog.Trigger>
      <Dialog.Header>
        <Dialog.Title>
          {values.title}
        </Dialog.Title>
      </Dialog.Header>
      <Dialog.Content>
        <Dialog.Description>
          {values.description}
        </Dialog.Description>
      </Dialog.Content>
      <Dialog.Footer>
        {(close) => (
          <>
            <Button onClick={close}>
              {'Cancel'}
            </Button>
            <Button
              tone={'danger'}
              variant={'primary'}
              onClick={close}
            >
              {'Delete project'}
            </Button>
          </>
        )}
      </Dialog.Footer>
    </Dialog>
  )
}

export const playground = definePlayground<DialogValues>({
  controls: [
    { name: 'side', options: ['unset', 'right', 'left', 'bottom'], type: 'select' },
    { name: 'dismissible', type: 'switch' },
    { name: 'showClose', type: 'switch', isDisabled: (values) => !values.dismissible },
    { isContent: true, name: 'title', type: 'text' },
    { isContent: true, name: 'description', type: 'text' }
  ],
  initial: INITIAL,
  isFramed: true,
  preview: DialogPreview,
  code: getCode
})
