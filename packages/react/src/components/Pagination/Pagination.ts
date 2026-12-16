import { pageList } from '../../../../core/src/lists'
import { cx } from '../../../../core/src/utils'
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
  onPageChange?: (page: number) => void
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
    onPageChange
  } = props
  const t = useT()
  const [page, setPage] = useControlled(pageProp, defaultPage || 1)
  const count = pageCount || 1
  const pages = pageList(page, count)

  function goToPage(next: number): void {
    const isOutOfRange = next < 1 || next > count

    if (isOutOfRange || next === page) {
      return
    }

    setPage(next)
    onPageChange?.(next)
  }

  function onPrevious(): void {
    goToPage(page - 1)
  }

  function onNext(): void {
    goToPage(page + 1)
  }

  function renderPage(item: number | string): ReactElement {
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
      goToPage(pageNumber)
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
      pages.map(renderPage),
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
