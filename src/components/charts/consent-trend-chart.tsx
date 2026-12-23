"use client"

import { Area, AreaChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { ConsentTrendPoint } from "@/types/consent-analytics"

const chartConfig: ChartConfig = {
  granted: { label: "Granted" },
  withdrawn: { label: "Withdrawn" },
  expired: { label: "Expired" },
}

export function ConsentTrendChart({
  data,
  className = "h-[240px] w-full",
}: {
  data: ConsentTrendPoint[]
  className?: string
}) {
  const points = data.map((point) => ({ ...point, label: point.date.slice(5) }))

  return (
    <ChartContainer config={chartConfig} className={className}>
      <AreaChart data={points} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="fillGranted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--success)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickMargin={10}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickMargin={8}
          width={32}
        />
        <ChartTooltip cursor={{ stroke: "var(--border)", strokeWidth: 1 }} content={<ChartTooltipContent />} />
        <Legend content={<ChartLegendContent />} verticalAlign="top" />
        <Area
          type="natural"
          dataKey="granted"
          stroke="var(--success)"
          strokeWidth={2}
          fill="url(#fillGranted)"
          dot={false}
        />
        <Area
          type="natural"
          dataKey="withdrawn"
          stroke="var(--warning)"
          strokeWidth={2}
          fill="transparent"
          dot={false}
        />
        <Area
          type="natural"
          dataKey="expired"
          stroke="var(--destructive)"
          strokeWidth={2}
          fill="transparent"
          dot={false}
        />
      </AreaChart>
    </ChartContainer>
  )
}
