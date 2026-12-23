import { Button, Toast } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import type { ToastOptions } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ToastValues = {
  action: boolean
  description: string
  duration: '10000' | 'Infinity' | 'unset'
  title: string
  tone: NonNullable<ToastOptions['tone']>
}

const INITIAL: ToastValues = {
  action: false,
  description: '',
  duration: 'unset',
  title: 'File archived',
  tone: 'neutral'
}

function quote(text: string): string {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`
}

function getCall(values: ToastValues): string {
  const {
    action,
    description,
    duration,
    title,
    tone
  } = values
  const fields = [
    action && "action: { label: 'Undo', onClick: () => Toast.show('File restored') }",
    description && `description: ${quote(description)}`,
    duration !== 'unset' && `duration: ${duration}`,
    `title: ${quote(title)}`,
    tone !== 'neutral' && `tone: ${quote(tone)}`
  ].filter((field): field is string => Boolean(field))

  if (fields.length === 1) {
    return `Toast.show(${quote(title)})`
  }

  return `Toast.show({
    ${fields.join(',\n    ')}
  })`
}

function getCode(values: ToastValues): string {
  return `import { Button, Toast } from '@thoth-dev/grid-ds'

function showToast() {
  ${getCall(values)}
}

<Button onClick={showToast}>Show toast</Button>`
}

function getOptions(values: ToastValues): ToastOptions {
  const {
    action,
    description,
    duration,
    title,
    tone
  } = values

  return {
    action: action ? { label: 'Undo', onClick: () => Toast.show('File restored') } : undefined,
    description: description || undefined,
    title,
    tone,
    ...(duration !== 'unset' && { duration: Number(duration) })
  }
}

function ToastPreview(props: { values: ToastValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Button onClick={() => Toast.show(getOptions(values))}>
      {'Show toast'}
    </Button>
  )
}

export const playground = definePlayground<ToastValues>({
  controls: [
    { name: 'tone', options: ['neutral', 'info', 'success', 'warning', 'danger'], type: 'select' },
    { name: 'action', type: 'switch' },
    { name: 'duration', options: ['unset', '10000', 'Infinity'], type: 'select' },
    { isContent: true, name: 'title', type: 'text' },
    { isContent: true, name: 'description', type: 'text' }
  ],
  initial: INITIAL,
  isFramed: true,
  preview: ToastPreview,
  code: getCode
})
