import { BottomSheet, Button } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { BottomSheetProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

const SNAP_POINTS = {
  '40% and 85%': ['40%', '85%'],
  '50%': ['50%'],
  auto: ['auto']
}

type BottomSheetValues = Required<Pick<BottomSheetProps, 'padded' | 'showClose'>> & {
  content: string
  snapPoints: keyof typeof SNAP_POINTS
  title: string
}

const INITIAL: BottomSheetValues = {
  content: 'Drag the handle up to see more, or down to close.',
  padded: true,
  showClose: true,
  snapPoints: '50%',
  title: 'Order 1042'
}

function getCode(values: BottomSheetValues): string {
  const points = SNAP_POINTS[values.snapPoints].map((point) => `'${point}'`)
  const props = [
    values.padded && 'padded',
    !values.showClose && 'showClose={false}',
    values.snapPoints !== '50%' && `snapPoints={[${points.join(', ')}]}`
  ].filter((prop) => typeof prop === 'string')

  return `import { BottomSheet, Button } from '@thoth-dev/grid-ds'

${formatTag('BottomSheet', props)}
  <BottomSheet.Trigger>
    <Button>Open sheet</Button>
  </BottomSheet.Trigger>
  <BottomSheet.Header>
${formatTextElement('BottomSheet.Title', [], values.title, '    ')}
  </BottomSheet.Header>
${formatTextElement('BottomSheet.Content', [], values.content, '  ')}
  <BottomSheet.Footer>
    {(close) => (
      <Button variant="primary" onClick={close}>Done</Button>
    )}
  </BottomSheet.Footer>
</BottomSheet>`
}

// Controlled, so that the sheet opens again when a value changes after it was closed.
function BottomSheetPreview(props: { values: BottomSheetValues }): ReactElement {
  const {
    values
  } = props
  const [isOpen, setOpen] = useState(true)

  useEffect(() => setOpen(true), [values])

  return (
    <BottomSheet
      open={isOpen}
      padded={values.padded}
      showClose={values.showClose}
      snapPoints={SNAP_POINTS[values.snapPoints]}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
    >
      <BottomSheet.Trigger>
        <Button>
          {'Open sheet'}
        </Button>
      </BottomSheet.Trigger>
      <BottomSheet.Header>
        <BottomSheet.Title>
          {values.title}
        </BottomSheet.Title>
      </BottomSheet.Header>
      <BottomSheet.Content>
        {values.content}
      </BottomSheet.Content>
      <BottomSheet.Footer>
        {(close) => (
          <Button
            variant={'primary'}
            onClick={close}
          >
            {'Done'}
          </Button>
        )}
      </BottomSheet.Footer>
    </BottomSheet>
  )
}

export const playground = definePlayground<BottomSheetValues>({
  controls: [
    { name: 'snapPoints', options: ['50%', '40% and 85%', 'auto'], type: 'select' },
    { name: 'padded', type: 'switch' },
    { name: 'showClose', type: 'switch' },
    { isContent: true, name: 'title', type: 'text' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: INITIAL,
  isFramed: true,
  preview: BottomSheetPreview,
  code: getCode
})
