import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';
import dayjs from 'dayjs';
import { z } from 'zod';

const Q = z.object({
  cpe: z.string(),
  year: z.coerce.number(),
  month: z.coerce.number().optional(),
  day: z.coerce.number().optional(),
  agg: z.enum(['hourly', 'daily', 'monthly']),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = Q.parse(Object.fromEntries(searchParams));

  const range = () => {
    if (q.agg === 'monthly')
      return [new Date(`${q.year}-01-01`), new Date(`${q.year + 1}-01-01`)];
    if (q.agg === 'daily') {
      const s = new Date(`${q.year}-${String(q.month).padStart(2, '0')}-01`);
      return [s, dayjs(s).add(1, 'month').toDate()];
    }
    const s = new Date(
      `${q.year}-${String(q.month).padStart(2, '0')}-${String(q.day).padStart(2, '0')}`
    );
    return [s, dayjs(s).add(1, 'day').toDate()];
  };

  const [start, end] = range();
  const rows = await prisma.energySourceConsumption.findMany({
    where: { cpe: q.cpe, hourTs: { gte: start, lt: end } },
    select: { source: true, kwh: true },
  });

  const totals: Record<string, number> = {};
  rows.forEach(
    (r) => (totals[r.source] = (totals[r.source] || 0) + Number(r.kwh))
  );
  return NextResponse.json({ totals });
}
