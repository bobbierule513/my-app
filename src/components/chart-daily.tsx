'use client';

import { useEffect, useState } from 'react';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function ChartDaily({
  year,
  month,
  cpe,
  onSelectDay,
}: {
  year: number;
  month: number;
  cpe?: string;
  onSelectDay: (_d: number) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any[]>([]);
  useEffect(() => {
    const qs = new URLSearchParams({
      agg: 'daily',
      year: String(year),
      month: String(month),
      ...(cpe ? { cpe } : {}),
    });
    fetch(`/api/consumption?${qs}`)
      .then((r) => r.json())
      .then((d) => setData(d.data));
  }, [year, month, cpe]);
  return (
    <div className='h-72'>
      <ResponsiveContainer width='100%' height='100%'>
        <BarChart
          data={data}
          onClick={(e) =>
            e?.activeLabel && onSelectDay(Number(e.activeLabel.split('-')[2]))
          }
        >
          <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
          <XAxis
            dataKey='day'
            tick={{ fontSize: 12 }}
            axisLine={{ stroke: '#e0e0e0' }}
          />
          <YAxis tick={{ fontSize: 12 }} axisLine={{ stroke: '#e0e0e0' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
            }}
          />
          <Bar dataKey='kwh' fill='#10b981' radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
