import { Button, Command } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { CommandGroup } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type CommandValues = {
  disabled: boolean
  icons: boolean
  inline: boolean
  placeholder: string
  shortcuts: boolean
}

const PLACEHOLDER = 'Type a command or search'

const ROWS = [
  { icon: 'home', label: 'Dashboard', shortcut: 'G D' },
  { icon: 'inbox', label: 'Orders', shortcut: 'G O' },
  { icon: 'plus', label: 'New order', shortcut: 'N' }
]

function getGroups(values: CommandValues): CommandGroup[] {
  const items = ROWS.map((row, index) => ({
    disabled: values.disabled && index === 1 ? true : undefined,
    icon: values.icons ? row.icon : undefined,
    label: row.label,
    shortcut: values.shortcuts ? row.shortcut : undefined
  }))

  return [{ items, label: 'Go to' }]
}

function getCode(values: CommandValues): string {
  const items = getGroups(values)[0].items.map((item) => {
    const fields = [
      item.disabled && 'disabled: true',
      item.icon && `icon: '${item.icon}'`,
      `label: '${item.label}'`,
      item.shortcut && `shortcut: '${item.shortcut}'`
    ].filter((field) => typeof field === 'string')

    return `      { ${fields.join(', ')} }`
  })
  const names = values.inline ? 'Command' : 'Button, Command'
  const props = [
    values.inline && 'inline',
    'groups={GROUPS}',
    values.placeholder !== PLACEHOLDER && formatAttribute('placeholder', values.placeholder)
  ].filter((prop) => typeof prop === 'string')
  const element = values.inline
    ? formatTag('Command', props, true)
    : `${formatTag('Command', props)}
  <Command.Trigger>
    <Button>Search</Button>
  </Command.Trigger>
</Command>`

  return `import { ${names} } from '@thoth-dev/grid-ds'

const GROUPS = [
  {
    items: [
${items.join(',\n')}
    ],
    label: 'Go to'
  }
]

${element}`
}

function CommandPreview(props: { values: CommandValues }): ReactElement {
  const {
    values
  } = props
  const placeholder = values.placeholder !== PLACEHOLDER ? values.placeholder : undefined

  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Command
        groups={getGroups(values)}
        inline={values.inline}
        placeholder={placeholder}
      >
        {!values.inline && (
          <Command.Trigger>
            <Button>
              {'Search'}
            </Button>
          </Command.Trigger>
        )}
      </Command>
    </div>
  )
}

export const playground = definePlayground<CommandValues>({
  controls: [
    { name: 'inline', type: 'switch' },
    { name: 'icons', type: 'switch' },
    { name: 'shortcuts', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'placeholder', type: 'text' }
  ],
  initial: {
    disabled: false,
    icons: true,
    inline: true,
    placeholder: PLACEHOLDER,
    shortcuts: true
  },
  preview: CommandPreview,
  code: getCode
})
