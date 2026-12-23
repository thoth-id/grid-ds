import { AppBar } from '@thoth-dev/grid-ds'
import { useRef } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { AppBarAction } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type AppBarValues = {
  actions: string
  back: boolean
  large: boolean
  title: string
}

const ACTIONS: AppBarAction[] = [
  { icon: 'search', label: 'Search' },
  { icon: 'plus', label: 'New order' }
]

function getCode(values: AppBarValues): string {
  const count = Number(values.actions)
  const actions = ACTIONS.slice(0, count)
    .map((action) => `  { icon: '${action.icon}', label: '${action.label}' }`)
    .join(',\n')
  const declaration = count ? `const ACTIONS = [\n${actions}\n]\n\n` : ''
  const props = [
    count > 0 && 'actions={ACTIONS}',
    values.large && 'large',
    formatAttribute('title', values.title),
    values.back && 'onBack={() => history.back()}'
  ].filter((prop) => typeof prop === 'string')

  return `import { AppBar } from '@thoth-dev/grid-ds'

${declaration}${formatTag('AppBar', props, true)}`
}

function AppBarPreview(props: { values: AppBarValues }): ReactElement {
  const {
    values
  } = props
  const scrollRef = useRef<HTMLDivElement>(null!)

  return (
    <div
      ref={scrollRef}
      style={{ border: '1px solid var(--gds-line)', height: 240, maxWidth: 360, overflow: 'auto', width: '100%' }}
      tabIndex={0}
    >
      <AppBar
        actions={ACTIONS.slice(0, Number(values.actions))}
        large={values.large}
        scrollRef={scrollRef}
        title={values.title}
        onBack={values.back ? () => {} : undefined}
      />
      <div style={{ height: 320, padding: 16 }}>
        {'Scroll this screen.'}
      </div>
    </div>
  )
}

export const playground = definePlayground<AppBarValues>({
  controls: [
    { name: 'actions', options: ['0', '1', '2'], type: 'segmented' },
    { name: 'back', type: 'switch' },
    { name: 'large', type: 'switch' },
    { isContent: true, name: 'title', type: 'text' }
  ],
  initial: {
    actions: '1',
    back: true,
    large: false,
    title: 'Orders'
  },
  isSingleTheme: true,
  preview: AppBarPreview,
  code: getCode
})
