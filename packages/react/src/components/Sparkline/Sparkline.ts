import { chartsFormat } from '../../../../core/src/charts'
import { cx } from '../../../../core/src/utils'
import { chartsWidth } from '../../shared/charts'
import { useLocale, useT } from '../../shared/i18n'
import { React, h, useRef } from '../../shared/react'
import type { ReactElement } from 'react'

export type ChartTone =
  | 'danger'
  | 'success'
  | 'warning'

export interface SparklineProps {
  className?: string
  data: number[]
  format?: (value: number) => string
  height?: number
  label?: string
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string
  showLast?: boolean
}

const SPARKLINE_PADDING = 3

function Sparkline(props: SparklineProps): ReactElement {
  const {
    className,
    data: dataProp,
    format,
    height,
    label,
    locale: localeProp,
    showLast
  } = props
  const data = dataProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const svgRef = useRef<SVGSVGElement>(null)
  const width = chartsWidth(svgRef)
  const chartHeight = height || 32
  const formatValue = format || chartsFormat(locale)
  const low = Math.min(...data)
  const high = Math.max(...data)
  const span = high - low || 1
  const count = data.length
  const last = data[count - 1]
  const prefix = label ? label + ': ' : ''
  let text = t('charts.noData')

  function getPointX(index: number): number {
    if (count < 2) {
      return SPARKLINE_PADDING
    }

    return SPARKLINE_PADDING + index * (width - SPARKLINE_PADDING * 2) / (count - 1)
  }

  function getPointY(value: number): number {
    if (high === low) {
      return chartHeight / 2
    }

    return chartHeight - SPARKLINE_PADDING - (value - low) / span * (chartHeight - SPARKLINE_PADDING * 2)
  }

  const path = data
    .map((value, index) => {
      const command = index === 0 ? 'M' : 'L'

      return command + getPointX(index).toFixed(1) + ' ' + getPointY(value).toFixed(1)
    })
    .join('')

  if (count) {
    text = t('charts.sparkline', {
      highest: formatValue(high),
      last: formatValue(last),
      lowest: formatValue(low),
      n: count
    })
  }

  const hasWidth = width > 0
  const hasPoints = count > 0
  const lastText = hasPoints ? formatValue(last) : ''

  return h('span', {
    'aria-label': prefix + text,
    className: cx('gds-spark', className),
    role: 'img'
  },
    h('svg', {
      ref: svgRef,
      'aria-hidden': true,
      className: 'gds-spark-svg',
      height: chartHeight
    },
      hasWidth && hasPoints && h(React.Fragment, null,
        h('path', {
          className: 'gds-spark-line',
          d: path
        }),
        showLast && h('rect', {
          fill: 'var(--gds-ink)',
          height: 5,
          width: 5,
          x: getPointX(count - 1) - 2.5,
          y: getPointY(last) - 2.5
        })
      )
    ),
    showLast && hasPoints && h('span', {
      'aria-hidden': true,
      className: 'gds-spark-val'
    },
      lastText
    )
  )
}

export { Sparkline }
