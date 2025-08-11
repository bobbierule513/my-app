'use client';

import { useEffect, useState } from 'react';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#ec4899', // Pink
];

export default function ChartEnergyBreakdown({
  year,
  month,
  day,
  cpe,
  agg,
}: {
  year: number;
  month?: number;
  day?: number;
  cpe?: string;
  agg: 'hourly' | 'daily' | 'monthly';
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any[]>([]);
  useEffect(() => {
    if (!cpe) return;
    const qs = new URLSearchParams({
      cpe,
      year: String(year),
      agg,
      ...(month && { month: String(month) }),
      ...(day && { day: String(day) }),
    });
    fetch(`/api/energy-breakdown?${qs}`)
      .then((r) => r.json())
      .then((d) => {
        const chartData = Object.entries(d.totals).map(([source, kwh]) => ({
          name: source,
          value: kwh,
        }));
        setData(chartData);
      });
  }, [year, month, day, cpe, agg]);
  return (
    <div className='h-72'>
      <ResponsiveContainer width='100%' height='100%'>
        <PieChart>
          <Pie
            data={data}
            cx='50%'
            cy='50%'
            labelLine={false}
            label={({ name, percent }) =>
              `${name} ${((percent || 0) * 100).toFixed(0)}%`
            }
            outerRadius={80}
            fill='#8884d8'
            dataKey='value'
          >
            {data.map((_entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
