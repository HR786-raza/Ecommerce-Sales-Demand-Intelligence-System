import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { useThemeStore } from '../../store/themeStore'
import { getAxisStyle, getGridStyle, getTooltipStyle } from '../../utils/chartConfig'
import { formatCurrency, formatNumber, formatPct } from '../../utils/format'

export interface HistogramItem {
  band?: string
  bin?: string
  name?: string
  count?: number
  avg_sales?: number
  avg_profit?: number
  avg_margin?: number
  value?: number
  [key: string]: any
}

export interface HistogramChartProps {
  data: HistogramItem[]
  xKey?: string
  height?: number | string
  mode?: 'distribution' | 'financial'
}

export const HistogramChart: React.FC<HistogramChartProps> = ({
  data,
  xKey = 'band',
  height = '100%',
  mode = 'financial',
}) => {
  const { theme } = useThemeStore()

  if (!data || data.length === 0) {
    return null
  }

  const axisStyle = getAxisStyle(theme)
  const gridStyle = getGridStyle(theme)
  const tooltipStyle = getTooltipStyle(theme)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
      >
        <CartesianGrid {...gridStyle} />

        <XAxis
          dataKey={xKey}
          {...axisStyle}
        />

        <YAxis
          tickFormatter={(val) =>
            mode === 'financial' ? formatCurrency(val, true) : formatNumber(val)
          }
          {...axisStyle}
        />

        <Tooltip
          {...tooltipStyle}
          formatter={(val: any, name: any) => {
            const num = Number(val)
            if (name.includes('Margin') || name.includes('margin')) {
              return [formatPct(num), name]
            }
            if (mode === 'financial') {
              return [formatCurrency(num), name]
            }
            return [formatNumber(num), name]
          }}
        />

        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />

        {mode === 'financial' ? (
          <>
            <Bar
              dataKey="avg_sales"
              name="Avg Sales"
              fill="#6366F1"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="avg_profit"
              name="Avg Profit"
              fill="#06B6D4"
              radius={[4, 4, 0, 0]}
            />
          </>
        ) : (
          <Bar
            dataKey="count"
            name="Order / Customer Count"
            fill="#8B5CF6"
            radius={[4, 4, 0, 0]}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  )
}
