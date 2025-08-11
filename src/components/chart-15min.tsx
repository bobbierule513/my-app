'use client';

import { useEffect, useState } from 'react';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function Chart15Min({
  year,
  month,
  day,
  cpe,
}: {
  year: number;
  month: number;
  day: number;
  cpe?: string;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any[]>([]);
  useEffect(() => {
    if (!cpe) return;
    const qs = new URLSearchParams({
      agg: '15min',
      year: String(year),
      month: String(month),
      day: String(day),
      cpe,
    });
    fetch(`/api/consumption?${qs}`)
      .then((r) => r.json())
      .then((d) => setData(d.data));
  }, [year, month, day, cpe]);
  return (
    <div className='h-72'>
      <ResponsiveContainer width='100%' height='100%'>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
          <XAxis
            dataKey='ts'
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
          <Line
            type='monotone'
            dataKey='kwh'
            stroke='#f59e0b'
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
