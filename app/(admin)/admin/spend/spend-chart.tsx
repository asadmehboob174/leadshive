'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'

type DataPoint = { date: string | null; spend: number; calls: number }

export default function SpendChart({
  data,
  budgetLimit,
}: {
  data: DataPoint[]
  budgetLimit: number
}) {
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-12">No spend data yet.</p>
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          tickFormatter={(v) => (v ? String(v).slice(5) : '')}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          tickFormatter={(v: number) => `$${v}`}
        />
        <Tooltip
          formatter={(value: number) => [`$${value.toFixed(4)}`, 'Spend']}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
        <ReferenceLine
          y={budgetLimit}
          stroke="#EF4444"
          strokeDasharray="4 4"
          label={{ value: `$${budgetLimit} limit`, position: 'right', fontSize: 11, fill: '#EF4444' }}
        />
        <ReferenceLine
          y={budgetLimit * 0.8}
          stroke="#F59E0B"
          strokeDasharray="4 4"
          label={{ value: '80%', position: 'right', fontSize: 10, fill: '#F59E0B' }}
        />
        <Line
          type="monotone"
          dataKey="spend"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
