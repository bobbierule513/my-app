import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';
import dayjs from 'dayjs';

export async function GET() {
  // annual = sum hourly per cpe per calendar year (latest year in DB)
  const latest = await prisma.consumptionHourly.findFirst({
    orderBy: { hourTs: 'desc' },
  });
  const year = latest ? dayjs(latest.hourTs).year() : dayjs().year();

  const hourly = await prisma.consumptionHourly.groupBy({
    by: ['cpe'],
    where: {
      hourTs: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      },
    },
    _sum: { kwh: true },
  });

  const buildings = await prisma.building.findMany();

  const data = buildings.map((b) => {
    const sum = hourly.find((h) => h.cpe === b.cpe)?._sum.kwh?.toNumber() ?? 0;
    return { ...b, annualKwh: sum };
  });

  return NextResponse.json({ year, data });
}
