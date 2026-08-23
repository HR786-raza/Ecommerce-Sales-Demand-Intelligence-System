import React from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts'
import { useThemeStore } from '../../store/themeStore'
import { getAxisStyle, getGridStyle, getTooltipStyle } from '../../utils/chartConfig'
import { formatCurrency, formatNumber, formatDate } from '../../utils/format'

export interface AreaChartPoint {
  date: string
  historicalSales?: number | null
  predictedSales?: number | null
  historicalQuantity?: number | null
  predictedQuantity?: number | null
  [key: string]: any
}

export interface AreaChartProps {
  historical: { date: string; value: number }[]
  forecast: { date: string; value: number }[]
  forecastStart?: string
  height?: number | string
  isCurrency?: boolean
  label?: string
}

export const AreaChart: React.FC<AreaChartProps> = ({
  historical = [],
  forecast = [],
  forecastStart,
  height = '100%',
  isCurrency = true,
  label = 'Sales',
}) => {
  const { theme } = useThemeStore()

  // Merge historical and forecast series
  const mergedData: AreaChartPoint[] = [
    ...historical.map((h) => ({
      date: h.date,
      historicalVal: h.value,
      forecastVal: null,
    })),
    ...forecast.map((f) => ({
      date: f.date,
      historicalVal: null,
      forecastVal: f.value,
    })),
  ]

  // Link the last historical point with the first forecast point for visual continuity
  if (historical.length > 0 && forecast.length > 0) {
    const lastHist = historical[historical.length - 1]
    const transitionPoint = mergedData.find((d) => d.date === lastHist.date)
    if (transitionPoint) {
      transitionPoint.forecastVal = lastHist.value
    }
  }

  if (mergedData.length === 0) {
    return null
  }

  const axisStyle = getAxisStyle(theme)
  const gridStyle = getGridStyle(theme)
  const tooltipStyle = getTooltipStyle(theme)
  const dividerDate = forecastStart || (forecast.length > 0 ? forecast[0].date : undefined)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={mergedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="histGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
          </linearGradient>
          <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.20} />
            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
          </linearGradient>
        </defs>

        <CartesianGrid {...gridStyle} />

        <XAxis
          dataKey="date"
          tickFormatter={(val) => formatDate(val, 'short')}
          {...axisStyle}
        />

        <YAxis
          tickFormatter={(val) =>
            isCurrency ? formatCurrency(val, true) : formatNumber(val)
          }
          {...axisStyle}
        />

        <Tooltip
          {...tooltipStyle}
          labelFormatter={(label) => formatDate(String(label), 'long')}
          formatter={(val: any, name: any) => {
            if (val === null || val === undefined) return [null, null]
            const num = Number(val)
            const formatted = isCurrency ? formatCurrency(num) : formatNumber(num)
            return [formatted, name]
          }}
        />

        <Legend
          wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
        />

        {/* Divider line marking forecast boundary */}
        {dividerDate && (
          <ReferenceLine
            x={dividerDate}
            stroke="rgba(255,255,255,0.25)"
            strokeDasharray="4 4"
            label={{
              value: 'Forecast →',
              position: 'top',
              fill: '#94A3B8',
              fontSize: 11,
              fontFamily: 'Inter, sans-serif',
            }}
          />
        )}

        {/* Historical Area */}
        <Area
          type="monotone"
          dataKey="historicalVal"
          name={`Historical ${label}`}
          stroke="#6366F1"
          strokeWidth={2.5}
          fill="url(#histGradient)"
          dot={false}
          activeDot={{ r: 5, fill: '#6366F1', strokeWidth: 0 }}
        />

        {/* Forecast Line with dashed stroke */}
        <Line
          type="monotone"
          dataKey="forecastVal"
          name={`Forecasted ${label}`}
          stroke="#06B6D4"
          strokeWidth={2.5}
          strokeDasharray="6 3"
          dot={false}
          activeDot={{ r: 5, fill: '#06B6D4', strokeWidth: 0 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
