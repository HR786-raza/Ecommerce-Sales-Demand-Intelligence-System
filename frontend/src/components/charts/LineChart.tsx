import React from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useThemeStore } from '../../store/themeStore'
import { getAxisStyle, getGridStyle, getTooltipStyle } from '../../utils/chartConfig'
import { formatCurrency, formatNumber, formatDate } from '../../utils/format'

export interface LineChartItem {
  date: string
  sales?: number
  value?: number
  profit?: number
  orders?: number
  [key: string]: any
}

export interface LineChartProps {
  data: LineChartItem[]
  dataKey?: string
  dataKey2?: string
  name?: string
  name2?: string
  color?: string
  color2?: string
  height?: number | string
  isCurrency?: boolean
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  dataKey = 'sales',
  dataKey2,
  name = 'Sales',
  name2 = 'Profit',
  color = '#6366F1',
  color2 = '#06B6D4',
  height = '100%',
  isCurrency = true,
}) => {
  const { theme } = useThemeStore()

  if (!data || data.length === 0) {
    return null
  }

  const axisStyle = getAxisStyle(theme)
  const gridStyle = getGridStyle(theme)
  const tooltipStyle = getTooltipStyle(theme)

  const gradId1 = `lineGrad-${dataKey}`
  const gradId2 = `lineGrad-${dataKey2 || 'secondary'}`

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId1} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0.0} />
          </linearGradient>
          {dataKey2 && (
            <linearGradient id={gradId2} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color2} stopOpacity={0.2} />
              <stop offset="95%" stopColor={color2} stopOpacity={0.0} />
            </linearGradient>
          )}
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
          formatter={(value: any, dataName: any) => [
            isCurrency ? formatCurrency(Number(value)) : formatNumber(Number(value)),
            dataName,
          ]}
        />

        {/* Main Area & Line */}
        <Area
          type="monotone"
          dataKey={dataKey}
          name={name}
          stroke={color}
          strokeWidth={2.5}
          fillOpacity={1}
          fill={`url(#${gradId1})`}
          dot={false}
          activeDot={{ r: 5, fill: color, strokeWidth: 0 }}
        />

        {/* Optional Secondary Line */}
        {dataKey2 && (
          <Line
            type="monotone"
            dataKey={dataKey2}
            name={name2}
            stroke={color2}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color2, strokeWidth: 0 }}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  )
}
