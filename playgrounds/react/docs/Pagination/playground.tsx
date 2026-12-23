import { Pagination } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type PaginationValues = {
  page: 'first' | 'last' | 'middle'
  pageCount: '20' | '5' | '7'
}

function getPage(values: PaginationValues): number {
  const count = Number(values.pageCount)

  if (values.page === 'first') {
    return 1
  }

  return values.page === 'last' ? count : Math.ceil(count / 2)
}

function getCode(values: PaginationValues): string {
  const page = getPage(values)
  const props = [
    page !== 1 && `defaultPage={${page}}`,
    `pageCount={${values.pageCount}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Pagination } from '@thoth-dev/grid-ds'

${formatTag('Pagination', props, true)}`
}

function PaginationPreview(props: { values: PaginationValues }): ReactElement {
  const page = getPage(props.values)
  const count = Number(props.values.pageCount)

  return (
    // The page is uncontrolled, so a new start needs a new element.
    <Pagination
      key={`${page}-${count}`}
      defaultPage={page}
      pageCount={count}
    />
  )
}

export const playground = definePlayground<PaginationValues>({
  controls: [
    { name: 'pageCount', options: ['5', '7', '20'], type: 'segmented' },
    { name: 'page', options: ['first', 'middle', 'last'], type: 'segmented' }
  ],
  initial: {
    page: 'middle',
    pageCount: '20'
  },
  preview: PaginationPreview,
  code: getCode
})
