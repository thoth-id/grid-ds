import { CHARTS_TONE, chartsStyle } from '../../../core/src/charts'
import { h, useEffect, useState } from './react'
import type { ReactElement, ReactNode } from 'react'

export type ChartThresholdTone =
  | 'danger'
  | 'success'
  | 'warning'

export interface ChartThreshold {
  label?: string
  tone?: ChartThresholdTone
  value: number
}

export type ChartKind = 'bar' | 'line'

export interface ChartTipRow {
  i: number
  name: string
  value: ReactNode
}

function chartsWidth(ref: { current: Element | null }): number {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!ref.current) {
      return
    }

    const element = ref.current

    function measure(): void {
      setWidth(Math.round(element.getBoundingClientRect().width))
    }

    measure()

    if (window.ResizeObserver) {
      const observer = new window.ResizeObserver(measure)

      observer.observe(element)

      return () => {
        observer.disconnect()
      }
    }

    window.addEventListener('resize', measure)

    return () => {
      window.removeEventListener('resize', measure)
    }
  }, [])

  return width
}

function renderChartsSwatch(index: number, kind: ChartKind): ReactElement {
  const style = chartsStyle(index)

  if (kind === 'bar') {
    return h('svg', {
      'aria-hidden': true,
      className: 'gds-chart-sw',
      height: 8,
      width: 8
    },
      h('rect', {
        fill: style.c,
        height: 8,
        width: 8
      })
    )
  }

  return h('svg', {
    'aria-hidden': true,
    className: 'gds-chart-sw',
    height: 8,
    width: 16
  },
    h('line', {
      stroke: style.c,
      strokeDasharray: style.d || undefined,
      strokeWidth: 2,
      x1: 0,
      x2: 16,
      y1: 4,
      y2: 4
    })
  )
}

function chartsLegend(series: { name: string }[], kind: ChartKind): ReactElement {
  return h('ul', { className: 'gds-chart-legend' },
    series.map((item, index) => {
      return h('li', { key: index },
        renderChartsSwatch(index, kind),
        item.name
      )
    })
  )
}

function chartsTip(
  title: string,
  rows: ChartTipRow[],
  x: number,
  y: number,
  width: number,
  kind: ChartKind
): ReactElement {
  const shouldFlip = x > width / 2

  return h('div', {
    'aria-hidden': true,
    className: 'gds-chart-tip',
    style: {
      left: shouldFlip ? x - 10 : x + 10,
      top: Math.max(0, y),
      transform: shouldFlip ? 'translateX(-100%)' : undefined
    }
  },
    h('div', { className: 'gds-chart-tip-t' }, title),
    rows.map((row, index) => {
      return h('div', {
        key: index,
        className: 'gds-chart-tip-r'
      },
        renderChartsSwatch(row.i, kind),
        h('span', { className: 'gds-chart-tip-n' }, row.name),
        h('span', { className: 'gds-chart-tip-v' }, row.value)
      )
    })
  )
}

function renderChartsCell(cell: ReactNode, index: number): ReactElement {
  if (index === 0) {
    return h('th', {
      key: index,
      scope: 'row'
    },
      cell
    )
  }

  return h('td', { key: index }, cell)
}

function chartsTable(
  label: string,
  head: ReactNode[],
  rows: ReactNode[][]
): ReactElement {
  return h('table', { className: 'gds-sr' },
    h('caption', null, label),
    h('thead', null,
      h('tr', null,
        head.map((cell, index) => {
          return h('th', {
            key: index,
            scope: 'col'
          },
            cell
          )
        })
      )
    ),
    h('tbody', null,
      rows.map((row, index) => {
        return h('tr', { key: index },
          row.map(renderChartsCell)
        )
      })
    )
  )
}

function chartsThresholds(
  thresholds: ChartThreshold[] | undefined,
  scale: (value: number) => number,
  isHorizontal: boolean,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  format: (value: number) => string
): ReactElement[] {
  return (thresholds ?? []).map((threshold, index) => {
    const color = CHARTS_TONE[threshold.tone || 'danger']
    const position = scale(threshold.value)
    const text = threshold.label || format(threshold.value)

    if (isHorizontal) {
      const isEnd = position > x1 - text.length * 7 - 8

      return h('g', {
        key: 't' + index,
        className: 'gds-chart-thr'
      },
        h('line', {
          stroke: color,
          strokeDasharray: '4 3',
          x1: position,
          x2: position,
          y1: y0,
          y2: y1
        }),
        h('text', {
          fill: color,
          textAnchor: isEnd ? 'end' : 'start',
          x: isEnd ? position - 4 : position + 4,
          y: y0 - 6
        },
          text
        )
      )
    }

    const isBelow = position < y0 + 14

    return h('g', {
      key: 't' + index,
      className: 'gds-chart-thr'
    },
      h('line', {
        stroke: color,
        strokeDasharray: '4 3',
        x1: x0,
        x2: x1,
        y1: position,
        y2: position
      }),
      h('text', {
        fill: color,
        textAnchor: 'end',
        x: x1 - 4,
        y: isBelow ? position + 13 : position - 5
      },
        text
      )
    )
  })
}

export { chartsLegend, chartsTable, chartsThresholds, chartsTip, chartsWidth }
