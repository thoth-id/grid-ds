import { Button, KeyboardShortcuts } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { KeyboardShortcutsGroup } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ShortcutsValues = {
  hotkey: '?' | 'h' | 'off'
  title: string
  width: 'unset' | '420'
}

const INITIAL: ShortcutsValues = {
  hotkey: '?',
  title: '',
  width: 'unset'
}

const GROUPS: KeyboardShortcutsGroup[] = [
  { label: 'Navigation', items: [{ label: 'Go to dashboard', keys: 'G D' }] },
  { label: 'Orders', items: [{ label: 'New order', keys: 'N' }] }
]

function getCode(values: ShortcutsValues): string {
  const groups = GROUPS.map((group) => {
    const items = group.items.map((item) => `{ label: '${item.label}', keys: '${String(item.keys)}' }`)

    return `    {\n      label: '${group.label}',\n      items: [${items.join(', ')}]\n    }`
  })
  const props = [
    `groups={[\n${groups.join(',\n')}\n  ]}`,
    values.hotkey === 'h' && 'hotkey="h"',
    values.hotkey === 'off' && 'hotkey={false}',
    values.title !== '' && formatAttribute('title', values.title),
    values.width !== 'unset' && `width={${values.width}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Button, KeyboardShortcuts } from '@thoth-dev/grid-ds'

${formatTag('KeyboardShortcuts', props)}
  <KeyboardShortcuts.Trigger>
    <Button>Shortcuts</Button>
  </KeyboardShortcuts.Trigger>
</KeyboardShortcuts>`
}

// Controlled, so that the dialog opens again when a value changes after it was closed.
function ShortcutsPreview(props: { values: ShortcutsValues }): ReactElement {
  const {
    values
  } = props
  const [isOpen, setOpen] = useState(true)

  useEffect(() => setOpen(true), [values])

  return (
    <KeyboardShortcuts
      groups={GROUPS}
      hotkey={values.hotkey === 'off' ? false : values.hotkey}
      open={isOpen}
      title={values.title || undefined}
      width={values.width === 'unset' ? undefined : Number(values.width)}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
    >
      <KeyboardShortcuts.Trigger>
        <Button>
          {'Shortcuts'}
        </Button>
      </KeyboardShortcuts.Trigger>
    </KeyboardShortcuts>
  )
}

export const playground = definePlayground<ShortcutsValues>({
  controls: [
    { name: 'hotkey', options: ['?', 'h', 'off'], type: 'segmented' },
    { name: 'width', options: ['unset', '420'], type: 'segmented' },
    { isContent: true, name: 'title', type: 'text' }
  ],
  initial: INITIAL,
  isFramed: true,
  preview: ShortcutsPreview,
  code: getCode
})
