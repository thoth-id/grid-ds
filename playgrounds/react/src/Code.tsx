import { Button, CodeBlock } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ReactElement } from 'react'

const LONG_CODE_LINES = 12
/** Ten whole lines and the padding above them. */
const COLLAPSED_HEIGHT = 212
const COPIED_MS = 1500

export interface CodeProps {
  code: string
  copy?: boolean
  language?: string
  title?: string
}

export function Code(props: CodeProps): ReactElement {
  const {
    code,
    copy,
    language = 'tsx',
    title
  } = props
  const [isOpen, setOpen] = useState(false)
  const text = code.trimEnd()
  const lines = text.split('\n').length
  const isLong = lines > LONG_CODE_LINES

  return (
    <>
      <CodeBlock
        code={text}
        copy={copy}
        language={language}
        maxHeight={isLong && !isOpen ? COLLAPSED_HEIGHT : undefined}
        title={title}
      />
      {isLong && (
        <div className={'code-more'}>
          <Button
            aria-expanded={isOpen}
            block
            size={'sm'}
            variant={'ghost'}
            onClick={() => setOpen(!isOpen)}
          >
            {isOpen ? 'Show less' : `Show all ${lines} lines`}
          </Button>
        </div>
      )}
    </>
  )
}

export interface CopyButtonProps {
  icon?: string
  label: string
  /** The text, or a function that fetches it. */
  text: string | (() => Promise<string>)
  variant?: 'ghost' | 'secondary'
}

export function CopyButton(props: CopyButtonProps): ReactElement {
  const {
    icon,
    label,
    text,
    variant = 'ghost'
  } = props
  const [result, setResult] = useState('')

  async function onCopy(): Promise<void> {
    try {
      if (typeof text === 'string') {
        await navigator.clipboard.writeText(text)
      } else {
        // The item takes the promise, so the copy still belongs to the click while the text is fetched.
        const blob = text().then((value) => new Blob([value], { type: 'text/plain' }))

        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
      }

      setResult('Copied')
    } catch {
      setResult('Could not copy')
    }

    setTimeout(() => setResult(''), COPIED_MS)
  }

  return (
    <Button
      icon={icon}
      size={'sm'}
      variant={variant}
      onClick={onCopy}
    >
      {result || label}
    </Button>
  )
}
