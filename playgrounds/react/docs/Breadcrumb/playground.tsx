import { Breadcrumb } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import type { BreadcrumbItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type BreadcrumbValues = {
  current: string
  levels: '2' | '3' | '4'
}

const PATH = [
  { href: '/projects', label: 'Projects' },
  { href: '/projects/q4', label: 'Q4 report' },
  { href: '/projects/q4/files', label: 'Files' }
]

function getPath(values: BreadcrumbValues): { href: string, label: string }[] {
  return PATH.slice(0, Number(values.levels) - 1)
}

function getCode(values: BreadcrumbValues): string {
  const links = getPath(values).map((item) => `    { href: '${item.href}', label: '${item.label}' },`)
  const current = /['\\]/.test(values.current) ? JSON.stringify(values.current) : `'${values.current}'`

  return `import { Breadcrumb } from '@thoth-dev/grid-ds'

<Breadcrumb
  items={[
${links.join('\n')}
    { label: ${current} }
  ]}
/>`
}

function BreadcrumbPreview(props: { values: BreadcrumbValues }): ReactElement {
  const {
    values
  } = props
  const items: BreadcrumbItem[] = getPath(values).map((item) => ({ href: '#Breadcrumb', label: item.label }))

  return <Breadcrumb items={[...items, { label: values.current }]} />
}

export const playground = definePlayground<BreadcrumbValues>({
  controls: [
    { name: 'levels', options: ['2', '3', '4'], type: 'segmented' },
    { isContent: true, name: 'current', type: 'text' }
  ],
  initial: {
    current: 'Settings',
    levels: '3'
  },
  preview: BreadcrumbPreview,
  code: getCode
})
