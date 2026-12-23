import { Carousel } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type CarouselValues = {
  label: string
  slideWidth: '40%' | '60%' | '80%' | '100%'
}

const PLANS = ['Free', 'Pro', 'Team', 'Business']

function getCode(values: CarouselValues): string {
  const props = [
    values.label !== '' && formatAttribute('label', values.label),
    values.slideWidth !== '80%' && `slideWidth="${values.slideWidth}"`
  ].filter((prop) => typeof prop === 'string')

  return `import { Carousel } from '@thoth-dev/grid-ds'

const PLANS = [${PLANS.map((plan) => `'${plan}'`).join(', ')}]

${formatTag('Carousel', props)}
  {PLANS.map((plan) => (
    <div key={plan} style={{ padding: 24 }}>{plan}</div>
  ))}
</Carousel>`
}

function CarouselPreview(props: { values: CarouselValues }): ReactElement {
  const {
    label,
    slideWidth
  } = props.values

  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Carousel label={label || undefined} slideWidth={slideWidth}>
        {PLANS.map((plan) => (
          <div key={plan} style={{ padding: 24 }}>{plan}</div>
        ))}
      </Carousel>
    </div>
  )
}

export const playground = definePlayground<CarouselValues>({
  controls: [
    { name: 'slideWidth', options: ['40%', '60%', '80%', '100%'], type: 'select' },
    { name: 'label', type: 'text' }
  ],
  initial: { label: 'Plans', slideWidth: '80%' },
  preview: CarouselPreview,
  code: getCode
})
