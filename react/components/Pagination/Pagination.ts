import { pageList } from '../../../core/lib/lists'
import { cx } from '../../../core/lib/utils'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface PaginationProps {
  className?: string
  defaultPage?: number
  label?: string
  nextLabel?: string
  page?: number
  pageCount: number
  previousLabel?: string
  onChange?: (page: number) => void
}

function Pagination(props: PaginationProps): ReactElement {
  const {
    className,
    defaultPage,
    label,
    nextLabel,
    page: pageProp,
    pageCount,
    previousLabel,
    onChange
  } = props
  const t = useT()
  const [page, setPage] = useControlled(pageProp, defaultPage || 1)
  const count = pageCount || 1
  const pages = pageList(page, count)

  function go(next: number): void {
    const isOutOfRange = next < 1 || next > count

    if (isOutOfRange || next === page) {
      return
    }

    setPage(next)
    onChange?.(next)
  }

  function onPrevious(): void {
    go(page - 1)
  }

  function onNext(): void {
    go(page + 1)
  }

  return h('nav', {
    'aria-label': label || t('pagination.label'),
    className: cx('gds-pagination', className)
  },
    h('div', { className: 'gds-group' },
      h('button', {
        'aria-label': previousLabel || t('pagination.previous'),
        className: 'gds-btn gds-btn--md gds-btn--icon',
        disabled: page <= 1,
        type: 'button',
        onClick: onPrevious
      },
        h(Icon, { name: 'left' })
      ),
      pages.map((item) => {
        if (typeof item === 'string') {
          return h('span', {
            key: item,
            'aria-hidden': true,
            className: 'gds-btn gds-btn--md gds-page gds-page-gap'
          },
            '…'
          )
        }

        const pageNumber = item

        function onPage(): void {
          go(pageNumber)
        }

        return h('button', {
          key: item,
          'aria-current': item === page ? 'page' : undefined,
          className: cx(
            'gds-btn gds-btn--md gds-page gds-tnum',
            item === page && 'gds-btn--primary'
          ),
          type: 'button',
          onClick: onPage
        },
          item
        )
      }),
      h('button', {
        'aria-label': nextLabel || t('pagination.next'),
        className: 'gds-btn gds-btn--md gds-btn--icon',
        disabled: page >= count,
        type: 'button',
        onClick: onNext
      },
        h(Icon, { name: 'right' })
      )
    )
  )
}

export { Pagination }
