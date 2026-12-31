"use client"

import { Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

export type GapBarDatum = {
  group: string
  savings: number
  credit: number
}

const chartConfig = {
  savings: { label: "Savings uptake" },
  credit: { label: "Credit uptake" },
} satisfies ChartConfig

export function GapBarChart({ data }: { data: GapBarDatum[] }) {
  const height = Math.max(100, data.length * 44 + 32)

  return (
    <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height }}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 0, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis
          type="number"
          domain={[0, 100]}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11 }}
          tickFormatter={(v: number) => `${v}%`}
        />
        <YAxis dataKey="group" type="category" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} width={132} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend content={<ChartLegendContent />} verticalAlign="top" height={28} />
        <Bar dataKey="savings" fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false} />
        <Bar dataKey="credit" fill="var(--chart-3)" radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  )
}
