import { DownloadButton } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTextElement } from '../../src/snippet'
import type { ButtonVariant, DownloadButtonProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type DownloadButtonValues = Required<Pick<DownloadButtonProps, 'disabled' | 'tone'>> & {
  children: string
  errorText: string
  fails: boolean
  size: 'lg' | 'md' | 'sm'
  sizeLabel: string
  variant: ButtonVariant
}

const INITIAL: DownloadButtonValues = {
  children: 'Export invoices',
  disabled: false,
  errorText: '',
  fails: false,
  size: 'md',
  sizeLabel: 'CSV, 1 KB',
  tone: 'neutral',
  variant: 'secondary'
}

function getCode(values: DownloadButtonValues): string {
  const props = [
    values.disabled && 'disabled',
    values.errorText !== '' && formatAttribute('errorText', values.errorText),
    'filename="invoices.csv"',
    values.size !== 'md' && `size="${values.size}"`,
    values.sizeLabel !== '' && formatAttribute('sizeLabel', values.sizeLabel),
    values.tone !== 'neutral' && `tone="${values.tone}"`,
    values.variant !== 'secondary' && `variant="${values.variant}"`,
    'onDownload={getInvoices}'
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { DownloadButton } from '@thoth-dev/grid-ds'",
    '',
    formatTextElement('DownloadButton', props, values.children)
  ].join('\n')
}

// Saves nothing: the button shows what a real download would.
function getSimulated(fails: boolean): () => Promise<void> {
  return () => new Promise((resolve, reject) => {
    setTimeout(() => fails ? reject(new Error('offline')) : resolve(), 800)
  })
}

function DownloadButtonPreview(props: { values: DownloadButtonValues }): ReactElement {
  const {
    values
  } = props

  return (
    <DownloadButton
      disabled={values.disabled}
      errorText={values.errorText || undefined}
      size={values.size}
      sizeLabel={values.sizeLabel || undefined}
      tone={values.tone}
      variant={values.variant}
      onDownload={getSimulated(values.fails)}
    >
      {values.children}
    </DownloadButton>
  )
}

export const playground = definePlayground<DownloadButtonValues>({
  controls: [
    { name: 'variant', options: ['primary', 'secondary', 'ghost'], type: 'select' },
    { name: 'tone', options: ['neutral', 'danger'], type: 'segmented' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'disabled', type: 'switch' },
    { name: 'fails', type: 'switch' },
    { isContent: true, name: 'children', type: 'text' },
    { isContent: true, name: 'sizeLabel', type: 'text' },
    { isContent: true, name: 'errorText', type: 'text' }
  ],
  initial: INITIAL,
  preview: DownloadButtonPreview,
  code: getCode
})
