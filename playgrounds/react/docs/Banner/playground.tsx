import { Banner, Button } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { BannerTone, IconName } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type BannerValues = {
  actions: boolean
  content: string
  dismissible: boolean
  icon: 'campaign' | 'lock' | 'schedule' | 'unset'
  title: boolean
  tone: BannerTone
}

const TITLE = 'Scheduled maintenance.'

function getCode(values: BannerValues): string {
  const names = ['Banner', values.actions && 'Button'].filter(Boolean)
  const props = [
    values.dismissible && 'dismissible',
    values.icon !== 'unset' && `icon="${values.icon}"`,
    values.tone !== 'neutral' && `tone="${values.tone}"`
  ].filter((prop) => typeof prop === 'string')
  const parts = [
    values.title && formatTextElement('Banner.Title', [], TITLE, '  '),
    formatTextElement('Banner.Content', [], values.content, '  '),
    values.actions && '  <Banner.Actions>\n    <Button size="sm">Details</Button>\n  </Banner.Actions>'
  ].filter((part) => typeof part === 'string')

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'

${formatTag('Banner', props)}
${parts.join('\n')}
</Banner>`
}

function BannerPreview(props: { values: BannerValues }): ReactElement {
  const {
    actions,
    content,
    dismissible,
    icon,
    title,
    tone
  } = props.values
  const [isClosed, setIsClosed] = useState(false)
  const glyph: IconName | undefined = icon === 'unset' ? undefined : icon

  if (isClosed) {
    return <Button onClick={() => setIsClosed(false)}>Show the banner again</Button>
  }

  return (
    <div style={{ width: '100%' }}>
      <Banner
        dismissible={dismissible}
        icon={glyph}
        tone={tone}
        onClose={() => setIsClosed(true)}
      >
        {title && (
          <Banner.Title>{TITLE}</Banner.Title>
        )}
        <Banner.Content>{content}</Banner.Content>
        {actions && (
          <Banner.Actions>
            <Button size={'sm'}>Details</Button>
          </Banner.Actions>
        )}
      </Banner>
    </div>
  )
}

export const playground = definePlayground<BannerValues>({
  controls: [
    { name: 'tone', options: ['neutral', 'info', 'warning', 'danger'], type: 'select' },
    { name: 'icon', options: ['unset', 'campaign', 'lock', 'schedule'], type: 'select' },
    { name: 'dismissible', type: 'switch' },
    { name: 'title', type: 'switch' },
    { name: 'actions', type: 'switch' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: {
    actions: true,
    content: 'The system will be down on Sunday.',
    dismissible: false,
    icon: 'unset',
    title: true,
    tone: 'neutral'
  },
  preview: BannerPreview,
  code: getCode
})
