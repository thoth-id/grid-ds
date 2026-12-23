import { Spectrum } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { SpectrumProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type SpectrumValues = {
  bands: '16' | '32' | 'default'
  height: '96' | '160' | '240'
  label: string
  mode: NonNullable<SpectrumProps['mode']>
  range: 'full' | 'low'
}

const DEFAULT_LABEL = 'Host voice'

const BINS = Array.from({ length: 1024 }, (_, index) => {
  const frequency = (index + 0.5) * 24000 / 1024
  const formant = (centre: number): number => {
    return Math.exp(-5 * Math.log2(frequency / centre) ** 2)
  }

  const peaks = 16 * formant(190) + 12 * formant(500) + 9 * formant(2400)

  return -14 - 20 * Math.log10(1 + frequency / 200) + peaks
})

function getCode(values: SpectrumValues): string {
  const props = [
    values.bands !== 'default' && `bands={${values.bands}}`,
    'bins={BINS}',
    values.range === 'low' && 'fMax={2000}',
    values.height !== '160' && `height={${values.height}}`,
    formatAttribute('label', values.label || DEFAULT_LABEL),
    values.mode === 'line' && 'mode="line"'
  ].filter((prop): prop is string => Boolean(prop))

  return `import { Spectrum } from '@thoth-dev/grid-ds'

// Sample bins in dB, from 0 to 24 kHz.
const BINS = Array.from({ length: 1024 }, (_, index) => {
  const frequency = (index + 0.5) * 24000 / 1024

  const formant = (centre: number) => {
    return Math.exp(-5 * Math.log2(frequency / centre) ** 2)
  }

  const peaks = 16 * formant(190) + 12 * formant(500) + 9 * formant(2400)

  return -14 - 20 * Math.log10(1 + frequency / 200) + peaks
})

${formatTag('Spectrum', props, true)}`
}

function SpectrumPreview(props: { values: SpectrumValues }): ReactElement {
  const {
    bands,
    height,
    label,
    mode,
    range
  } = props.values

  return (
    <div style={{ maxWidth: 560, width: '100%' }}>
      <Spectrum
        bands={bands === 'default' ? undefined : Number(bands)}
        bins={BINS}
        fMax={range === 'low' ? 2000 : undefined}
        height={Number(height)}
        label={label || DEFAULT_LABEL}
        mode={mode}
      />
    </div>
  )
}

export const playground = definePlayground<SpectrumValues>({
  controls: [
    { name: 'mode', options: ['bars', 'line'], type: 'segmented' },
    { name: 'bands', options: ['default', '16', '32'], type: 'segmented' },
    { name: 'range', options: ['full', 'low'], type: 'segmented' },
    { name: 'height', options: ['96', '160', '240'], type: 'segmented' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: {
    bands: 'default',
    height: '160',
    label: DEFAULT_LABEL,
    mode: 'bars',
    range: 'full'
  },
  preview: SpectrumPreview,
  code: getCode
})
