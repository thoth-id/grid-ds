import { chartsFormat, chartsKey, chartsStyle, chartsTicks } from '../../../../core/src/charts'
import { cx } from '../../../../core/src/utils'
import { chartsLegend, chartsTable, chartsThresholds, chartsTip, chartsWidth } from '../../shared/charts'
import { useLocale, useT } from '../../shared/i18n'
import { React, h, useRef, useState } from '../../shared/react'
import type { ChartThreshold } from '../../shared/charts'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface BarSeries {
  data: number[]
  name: string
}

export interface BarChartProps {
  axisFormat?: (value: number) => string
  categories: string[]
  className?: string
  data?: number[]
  format?: (value: number) => string
  height?: number
  label?: string
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string
  name?: string
  orientation?: 'horizontal' | 'vertical'
  series?: BarSeries[]
  thresholds?: ChartThreshold[]
}

interface BarFocus {
  category: number
  series: number
}

interface BarRect {
  category: number
  height: number
  series: number
  width: number
  x: number
  y: number
}

const BAR_MARGIN_BOTTOM = 26

const BAR_MARGIN_RIGHT = 14

function getBarActive(
  isClosed: boolean,
  hover: number | null,
  focus: BarFocus | null
): number | null {
  if (isClosed) {
    return null
  }

  if (hover !== null) {
    return hover
  }

  if (focus) {
    return focus.category
  }

  return null
}

function getBarFocusIndex(focus: BarFocus | null, seriesCount: number): number {
  if (!focus) {
    return 0
  }

  return focus.category * seriesCount + focus.series
}

function BarChart(props: BarChartProps): ReactElement {
  const {
    axisFormat,
    categories: categoriesProp,
    className,
    data: dataProp,
    format,
    height,
    label,
    locale: localeProp,
    name,
    orientation,
    series: seriesProp,
    thresholds: thresholdsProp
  } = props
  const categories = categoriesProp || []
  const data = dataProp || []
  const thresholds = thresholdsProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const [hover, setHover] = useState<number | null>(null)
  const [focus, setFocus] = useState<BarFocus | null>(null)
  const [isClosed, setIsClosed] = useState(false)
  const plotRef = useRef<HTMLDivElement>(null)
  const barRefs = useRef<(HTMLDivElement | null)[]>([])
  const width = chartsWidth(plotRef)
  const isHorizontal = orientation === 'horizontal'
  const chartHeight = height || 240
  const defaultSeries = [
    {
      data,
      name: name || t('charts.value')
    }
  ]
  const series = seriesProp || defaultSeries
  const seriesCount = series.length
  const count = categories.length
  const formatValue = format || chartsFormat(locale)
  const formatAxis = axisFormat || formatValue
  const values = [0]

  for (const item of series) {
    values.push(...item.data)
  }

  for (const threshold of thresholds) {
    values.push(threshold.value)
  }

  let maxLength = 0

  for (const category of categories) {
    maxLength = Math.max(maxLength, String(category).length)
  }

  const hasThresholdLabels = isHorizontal && thresholds.length > 0
  const marginTop = hasThresholdLabels ? 22 : 10
  const plotHeight = chartHeight - marginTop - BAR_MARGIN_BOTTOM
  let tickCount = 5

  if (!isHorizontal) {
    const fitTickCount = Math.floor(plotHeight / 44) + 1
    const cappedTickCount = Math.min(6, fitTickCount)

    tickCount = Math.max(3, cappedTickCount)
  }

  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const axis = chartsTicks(minValue, maxValue, tickCount)
  let tickWidth = 0

  for (const tick of axis.ticks) {
    tickWidth = Math.max(tickWidth, formatAxis(tick).length)
  }

  let marginLeft = tickWidth * 7.2 + 14

  if (isHorizontal) {
    const labelWidth = Math.max(48, maxLength * 6.6 + 16)

    marginLeft = Math.min(150, labelWidth)
  }

  const x0 = marginLeft
  const x1 = width - BAR_MARGIN_RIGHT
  const y0 = marginTop
  const y1 = chartHeight - BAR_MARGIN_BOTTOM
  const plotStart = isHorizontal ? y0 : x0
  const span = isHorizontal ? y1 - y0 : x1 - x0
  const bandCount = Math.max(1, count)
  const band = span / bandCount
  const maxBarWidth = isHorizontal ? 28 : 56
  const barWidth = Math.min(maxBarWidth, band * 0.72 / seriesCount)
  const groupWidth = barWidth * seriesCount + (seriesCount - 1)
  const rects: BarRect[] = []
  const labelSize = isHorizontal ? 18 : maxLength * 6.6 + 10
  const bandSize = Math.max(1, band)
  const labelRatio = Math.ceil(labelSize / bandSize)
  const labelStep = Math.max(1, labelRatio)
  const active = getBarActive(isClosed, hover, focus)
  const focusIndex = getBarFocusIndex(focus, seriesCount)
  const title = label || t('charts.bar')
  const seriesNames = series.map((item) => item.name)
  let summary = t('charts.barSummary', {
    label: title,
    n: count
  })

  function scale(value: number): number {
    const ratio = (value - axis.lo) / (axis.hi - axis.lo)

    if (isHorizontal) {
      return x0 + ratio * (x1 - x0)
    }

    return y1 - ratio * (y1 - y0)
  }

  if (seriesCount > 1) {
    summary = t('charts.barSummaryMulti', {
      label: title,
      n: count,
      names: seriesNames.join(' ' + t('charts.and') + ' ')
    })
  }

  for (let categoryIndex = 0; categoryIndex < count; categoryIndex++) {
    const offset = plotStart + band * categoryIndex + (band - groupWidth) / 2

    for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex++) {
      const end = scale(series[seriesIndex].data[categoryIndex])
      const start = scale(0)
      const position = offset + seriesIndex * (barWidth + 1)
      const length = Math.abs(end - start)
      const lower = Math.min(start, end)

      if (isHorizontal) {
        rects.push({
          category: categoryIndex,
          height: barWidth,
          series: seriesIndex,
          width: length,
          x: lower,
          y: position
        })
      } else {
        rects.push({
          category: categoryIndex,
          height: length,
          series: seriesIndex,
          width: barWidth,
          x: position,
          y: lower
        })
      }
    }
  }

  function focusBar(index: number): void {
    barRefs.current[index]?.focus()
  }

  function onKey(event: ReactKeyboardEvent<HTMLDivElement>, index: number): void {
    if (event.key === 'Escape') {
      setIsClosed(true)
      setHover(null)

      return
    }

    const next = chartsKey(event, index, count * seriesCount)

    if (next !== null) {
      setIsClosed(false)
      focusBar(next)
    }
  }

  function onHitPointerLeave(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.pointerType === 'mouse') {
      setHover(null)
    }
  }

  function renderTick(tick: number): ReactElement {
    const position = scale(tick)
    const text = formatAxis(tick)

    if (isHorizontal) {
      return h('g', { key: 'g' + tick },
        h('line', {
          className: 'gds-chart-grid',
          x1: position,
          x2: position,
          y1: y0,
          y2: y1
        }),
        h('text', {
          className: 'gds-chart-tick',
          textAnchor: 'middle',
          x: position,
          y: y1 + 16
        },
          text
        )
      )
    }

    return h('g', { key: 'g' + tick },
      h('line', {
        className: 'gds-chart-grid',
        x1: x0,
        x2: x1,
        y1: position,
        y2: position
      }),
      h('text', {
        className: 'gds-chart-tick',
        textAnchor: 'end',
        x: x0 - 8,
        y: position + 4
      },
        text
      )
    )
  }

  function renderCategoryLabel(category: string, index: number): ReactElement | null {
    if (index % labelStep !== 0) {
      return null
    }

    const middle = plotStart + band * (index + 0.5)
    let text = String(category)

    const isTooLong = text.length * 6.6 > marginLeft - 16

    if (isHorizontal && isTooLong) {
      text = text.slice(0, Math.floor((marginLeft - 16) / 6.6) - 1) + '…'
    }

    if (isHorizontal) {
      return h('text', {
        key: 'c' + index,
        className: 'gds-chart-cat',
        textAnchor: 'end',
        x: x0 - 8,
        y: middle + 4
      },
        text
      )
    }

    return h('text', {
      key: 'c' + index,
      className: 'gds-chart-cat',
      textAnchor: 'middle',
      x: middle,
      y: y1 + 16
    },
      text
    )
  }

  function renderHighlight(): ReactElement | null {
    if (active === null) {
      return null
    }

    if (isHorizontal) {
      return h('rect', {
        className: 'gds-chart-hl',
        height: band,
        width: x1 - x0,
        x: x0,
        y: y0 + band * active
      })
    }

    return h('rect', {
      className: 'gds-chart-hl',
      height: y1 - y0,
      width: band,
      x: x0 + band * active,
      y: y0
    })
  }

  function renderAxisLine(): ReactElement {
    const zero = scale(0)

    if (isHorizontal) {
      return h('line', {
        className: 'gds-chart-axis',
        x1: zero,
        x2: zero,
        y1: y0,
        y2: y1
      })
    }

    return h('line', {
      className: 'gds-chart-axis',
      x1: x0,
      x2: x1,
      y1: zero,
      y2: zero
    })
  }

  function renderRect(rect: BarRect): ReactElement {
    return h('rect', {
      key: rect.category + '-' + rect.series,
      fill: chartsStyle(rect.series).c,
      height: rect.height,
      width: rect.width,
      x: rect.x,
      y: rect.y
    })
  }

  function renderTip(index: number): ReactElement {
    const extent = rects.slice(index * seriesCount, index * seriesCount + seriesCount)
    const rows = series.map((item, seriesIndex) => ({
      i: seriesIndex,
      name: item.name,
      value: formatValue(item.data[index])
    }))
    let tipX = x0 + band * (index + 0.5)
    let tipY = Math.min(...extent.map((rect) => rect.y)) - 8

    if (isHorizontal) {
      tipX = Math.max(...extent.map((rect) => rect.x + rect.width))
      tipY = y0 + band * index
    }

    return chartsTip(String(categories[index]), rows, tipX, tipY, width, 'bar')
  }

  function renderBand(index: number): ReactElement {
    function onPointer(): void {
      setIsClosed(false)
      setHover(index)
    }

    let style = {
      height: y1 - y0,
      left: x0 + band * index,
      top: y0,
      width: band
    }

    if (isHorizontal) {
      style = {
        height: band,
        left: x0,
        top: y0 + band * index,
        width: x1 - x0
      }
    }

    return h('div', {
      key: 'b' + index,
      className: 'gds-chart-band',
      style,
      onPointerDown: onPointer,
      onPointerMove: onPointer
    })
  }

  function renderFocus(rect: BarRect, index: number): ReactElement {
    const seriesLabel = seriesCount > 1 ? ', ' + series[rect.series].name : ''
    const value = formatValue(series[rect.series].data[rect.category])

    function setRef(element: HTMLDivElement | null): void {
      barRefs.current[index] = element
    }

    function onFocus(): void {
      setIsClosed(false)
      setFocus({
        category: rect.category,
        series: rect.series
      })
    }

    function onBlur(): void {
      setFocus(null)
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
      onKey(event, index)
    }

    return h('div', {
      key: 'f' + index,
      ref: setRef,
      'aria-label': categories[rect.category] + seriesLabel + ': ' + value,
      className: 'gds-chart-focus',
      role: 'img',
      style: {
        height: Math.max(rect.height, 1) + 4,
        left: rect.x - 2,
        top: rect.y - 2,
        width: Math.max(rect.width, 1) + 4
      },
      tabIndex: index === focusIndex ? 0 : -1,
      onBlur,
      onFocus,
      onKeyDown
    })
  }

  function renderBody(): ReactNode {
    if (width <= 0) {
      return null
    }

    const svg = h('svg', {
      'aria-label': summary,
      className: 'gds-chart-svg',
      height: chartHeight,
      role: 'img',
      width
    },
      renderHighlight(),
      axis.ticks.map(renderTick),
      renderAxisLine(),
      rects.map(renderRect),
      categories.map(renderCategoryLabel),
      chartsThresholds(thresholds, scale, isHorizontal, x0, x1, y0, y1, formatValue)
    )
    const hit = h('div', {
      'aria-label': t('charts.barValues', { label: title }),
      className: 'gds-chart-hit',
      role: 'group',
      onPointerLeave: onHitPointerLeave
    },
      categories.map((_, index) => renderBand(index)),
      rects.map(renderFocus)
    )

    return h(React.Fragment, null,
      svg,
      hit,
      active === null ? null : renderTip(active)
    )
  }

  const body = renderBody()
  const tableHead = [t('charts.category')].concat(seriesNames)
  const tableRows = categories.map((category, index) => {
    const cells = series.map((item) => formatValue(item.data[index]))

    return [String(category)].concat(cells)
  })

  return h('div', { className: cx('gds-chart', className) },
    seriesCount > 1 && chartsLegend(series, 'bar'),
    h('div', {
      ref: plotRef,
      className: 'gds-chart-plot',
      style: { height: chartHeight }
    },
      body
    ),
    chartsTable(title, tableHead, tableRows)
  )
}

export { BarChart }
