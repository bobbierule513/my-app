import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';
import dayjs from 'dayjs';
import { z } from 'zod';

const Q = z.object({
  cpe: z.string().optional(),
  year: z.coerce.number().optional(),
  month: z.coerce.number().optional(), // 1-12
  day: z.coerce.number().optional(), // 1-31
  agg: z.enum(['monthly', 'daily', '15min']),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = Q.parse(Object.fromEntries(searchParams));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {};
  let start: Date, end: Date;

  if (q.agg === 'monthly') {
    // return 12 bars for selected year (all buildings or specific cpe)
    const y = q.year ?? dayjs().year();
    start = new Date(`${y}-01-01`);
    end = new Date(`${y + 1}-01-01`);
    where.hourTs = { gte: start, lt: end };
    if (q.cpe) where.cpe = q.cpe;

    // group by month
    const rows = await prisma.consumptionHourly.findMany({
      where,
      select: { hourTs: true, kwh: true, cpe: true },
    });
    const buckets: Record<string, number> = {};
    rows.forEach((r) => {
      const key = dayjs(r.hourTs).format('YYYY-MM');
      buckets[key] = (buckets[key] || 0) + Number(r.kwh);
    });
    const data = Array.from({ length: 12 }, (_, i) => {
      const key = `${y}-${String(i + 1).padStart(2, '0')}`;
      return { month: key, kwh: buckets[key] || 0 };
    });
    return NextResponse.json({ data });
  }

  if (q.agg === 'daily') {
    const y = q.year!,
      m = q.month!;
    start = new Date(`${y}-${String(m).padStart(2, '0')}-01`);
    end = dayjs(start).add(1, 'month').toDate();
    where.hourTs = { gte: start, lt: end };
    if (q.cpe) where.cpe = q.cpe;

    const rows = await prisma.consumptionHourly.findMany({
      where,
      select: { hourTs: true, kwh: true },
    });
    const buckets: Record<string, number> = {};
    rows.forEach((r) => {
      const key = dayjs(r.hourTs).format('YYYY-MM-DD');
      buckets[key] = (buckets[key] || 0) + Number(r.kwh);
    });
    const days = dayjs(end).diff(dayjs(start), 'day');
    const data = Array.from({ length: days }, (_, i) => {
      const d = dayjs(start).add(i, 'day').format('YYYY-MM-DD');
      return { day: d, kwh: buckets[d] || 0 };
    });
    return NextResponse.json({ data });
  }

  // 15-min: fetch raw 15-min for chosen day
  const y = q.year!,
    m = q.month!,
    d = q.day!;
  const dayStart = new Date(
    `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T00:00:00Z`
  );
  const dayEnd = dayjs(dayStart).add(1, 'day').toDate();
  const rows = await prisma.smartReading15m.findMany({
    where: { cpe: q.cpe, timestamp: { gte: dayStart, lt: dayEnd } },
    orderBy: { timestamp: 'asc' },
    select: { timestamp: true, activeKwh: true },
  });
  return NextResponse.json({
    data: rows.map((r) => ({ ts: r.timestamp, kwh: Number(r.activeKwh) })),
  });
}
