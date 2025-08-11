import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse';
import { createReadStream } from 'node:fs';

const prisma = new PrismaClient();

const d = (n: string) => parseFloat(n || '0');

const parseCsv = (path: string) =>
  new Promise<any[]>((res, rej) => {
    const rows: any[] = [];
    createReadStream(path)
      .pipe(parse({ columns: true, trim: true, skip_empty_lines: true }))
      .on('data', (r) => {
        console.log('Raw CSV row:', r);
        rows.push(r);
      })
      .on('end', () => res(rows))
      .on('error', rej);
  });

(async () => {
  const buildings = [
    {
      cpe: 'CPE10001',
      lat: 40.63,
      lon: -8.648,
      totalArea: 3200,
      name: 'Hotel A',
      fullAddress: 'Rua Fictícia 48, Setúbal',
    },
    {
      cpe: 'CPE10002',
      lat: 38.725,
      lon: -9.151,
      totalArea: 2700,
      name: 'Hotel B',
      fullAddress: 'Travessa Oculta 92, Braga',
    },
    {
      cpe: 'CPE10003',
      lat: 38.724,
      lon: -9.151,
      totalArea: 4000,
      name: 'Hotel C',
      fullAddress: 'Largo Imaginário 112, Coimbra',
    },
    {
      cpe: 'CPE10004',
      lat: 38.725,
      lon: -9.151,
      totalArea: 1800,
      name: 'Hotel D',
      fullAddress: 'Avenida Inventada 19, Lisboa',
    },
    {
      cpe: 'CPE10005',
      lat: 41.154,
      lon: -8.63,
      totalArea: 5000,
      name: 'Hotel E',
      fullAddress: 'Estrada Exemplo 158, Porto',
    },
    {
      cpe: 'CPE10006',
      lat: 38.728,
      lon: -9.148,
      totalArea: 3500,
      name: 'Hotel F',
      fullAddress: 'Rua Fictícia 139, Faro',
    },
    {
      cpe: 'CPE10007',
      lat: 41.154,
      lon: -8.649,
      totalArea: 2200,
      name: 'Hotel G',
      fullAddress: 'Travessa Oculta 67, Braga',
    },
    {
      cpe: 'CPE10008',
      lat: 41.152,
      lon: -8.63,
      totalArea: 2700,
      name: 'Hotel H',
      fullAddress: 'Largo Imaginário 14, Coimbra',
    },
    {
      cpe: 'CPE10009',
      lat: 39.547,
      lon: -8.976,
      totalArea: 3200,
      name: 'Hotel I',
      fullAddress: 'Rua Fictícia 87, Leiria',
    },
    {
      cpe: 'CPE10010',
      lat: 40.658,
      lon: -7.912,
      totalArea: 2500,
      name: 'Hotel J',
      fullAddress: 'Avenida Inventada 36, Porto',
    },
    {
      cpe: 'CPE10011',
      lat: 40.632,
      lon: -7.907,
      totalArea: 1800,
      name: 'Hotel K',
      fullAddress: 'Rua Fictícia 111, Lisboa',
    },
    {
      cpe: 'CPE10012',
      lat: 40.655,
      lon: -7.925,
      totalArea: 3500,
      name: 'Hotel L',
      fullAddress: 'Estrada Exemplo 102, Setúbal',
    },
    {
      cpe: 'CPE10013',
      lat: 40.589,
      lon: -8.683,
      totalArea: 2700,
      name: 'Hotel M',
      fullAddress: 'Avenida Inventada 153, Coimbra',
    },
    {
      cpe: 'CPE10014',
      lat: 38.708,
      lon: -9.143,
      totalArea: 2200,
      name: 'Hotel N',
      fullAddress: 'Travessa Oculta 165, Faro',
    },
    {
      cpe: 'CPE10015',
      lat: 41.154,
      lon: -8.63,
      totalArea: 4000,
      name: 'Hotel O',
      fullAddress: 'Largo Imaginário 195, Braga',
    },
  ];

  for (const building of buildings) {
    await prisma.building.upsert({
      where: { cpe: building.cpe },
      create: building,
      update: {},
    });
  }

  // 2) Smart readings (15m)
  const sm = await parseCsv('./data/smart_meter.csv');
  // batch insert
  for (let i = 0; i < sm.length; i += 1000) {
    const chunk = sm.slice(i, i + 1000);
    await prisma.smartReading15m.createMany({
      data: chunk.map((r) => {
        const [datePart, timePart] = r.timestamp.split(' ');
        const [day, month, year] = datePart.split('-');
        const [hour, minute] = timePart.split(':');
        const parsedDate = new Date(
          parseInt(year),
          parseInt(month) - 1,
          parseInt(day),
          parseInt(hour),
          parseInt(minute)
        );
        return {
          cpe: r.cpe,
          timestamp: parsedDate,
          activeKwh: d(r.active_energy),
        };
      }),
    });
  }

  // 3) Aggregate to hourly
  const byKey: Record<string, number> = {};
  sm.forEach((r) => {
    const [datePart, timePart] = r.timestamp.split(' ');
    const [day, month, year] = datePart.split('-');
    const [hour, minute] = timePart.split(':');
    const date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hour),
      parseInt(minute)
    );
    const hourTs = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      0,
      0,
      0
    );
    const key = `${r.cpe}|${hourTs.toISOString()}`;
    byKey[key] = (byKey[key] || 0) + d(r.active_energy);
  });

  const hourlyRows = Object.entries(byKey).map(([k, kwh]) => {
    const [cpe, hourTs] = k.split('|');
    return { cpe, hourTs: new Date(hourTs), kwh };
  });

  for (let i = 0; i < hourlyRows.length; i += 1000) {
    await prisma.consumptionHourly.createMany({
      data: hourlyRows.slice(i, i + 1000).map((r) => ({
        cpe: r.cpe,
        hourTs: r.hourTs,
        kwh: r.kwh,
      })),
    });
  }

  // 4) Energy mix (hourly percentages 0..1)
  const mix = await parseCsv('./data/energy_source_breakdown.csv');
  for (let i = 0; i < mix.length; i += 1000) {
    const chunk = mix.slice(i, i + 1000);
    await prisma.energyMixHourly.createMany({
      data: chunk.map((r) => ({
        hourTs: (() => {
          const [datePart, timePart] = r.timestamp.split(' ');
          const [day, month, year] = datePart.split('-');
          const [hour, minute] = timePart.split(':');
          return new Date(
            parseInt(year),
            parseInt(month) - 1,
            parseInt(day),
            parseInt(hour),
            parseInt(minute)
          );
        })(),
        renewable: d(r.renewable),
        renewable_biomass: d(r.renewable_biomass),
        renewable_hydro: d(r.renewable_hydro),
        renewable_solar: d(r.renewable_solar),
        renewable_wind: d(r.renewable_wind),
        renewable_geothermal: d(r.renewable_geothermal),
        renewable_otherrenewable: d(r.renewable_otherrenewable),
        nonrenewable: d(r.nonrenewable),
        nonrenewable_coal: d(r.nonrenewable_coal),
        nonrenewable_gas: d(r.nonrenewable_gas),
        nonrenewable_nuclear: d(r.nonrenewable_nuclear),
        nonrenewable_oil: d(r.nonrenewable_oil),
        hydropumpedstorage: d(r.hydropumpedstorage),
        unknown: d(r.unknown),
      })),
    });
  }

  // 5) Derive per-source consumption: hourly kWh * hourly % per source
  const sources = [
    'renewable',
    'renewable_biomass',
    'renewable_hydro',
    'renewable_solar',
    'renewable_wind',
    'renewable_geothermal',
    'renewable_otherrenewable',
    'nonrenewable',
    'nonrenewable_coal',
    'nonrenewable_gas',
    'nonrenewable_nuclear',
    'nonrenewable_oil',
    'hydropumpedstorage',
    'unknown',
  ];

  // naive join in-memory for seed (SQLite); acceptable for challenge dataset size
  const mixByHour = new Map<string, any>();
  mix.forEach((r) => {
    const [datePart, timePart] = r.timestamp.split(' ');
    const [day, month, year] = datePart.split('-');
    const [hour, minute] = timePart.split(':');
    const date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hour),
      parseInt(minute)
    );
    const hourTs = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      date.getHours(),
      0,
      0,
      0
    );
    mixByHour.set(hourTs.toISOString(), r);
  });

  const esc: { cpe: string; hourTs: Date; source: string; kwh: number }[] = [];
  hourlyRows.forEach((h) => {
    const hourTs = new Date(
      h.hourTs.getFullYear(),
      h.hourTs.getMonth(),
      h.hourTs.getDate(),
      h.hourTs.getHours(),
      0,
      0,
      0
    );
    const m = mixByHour.get(hourTs.toISOString());
    if (!m) return;
    sources.forEach((s) => {
      const pct = d(m[s] ?? '0');
      const kwh = h.kwh * pct;
      if (kwh > 0) esc.push({ cpe: h.cpe, hourTs: h.hourTs, source: s, kwh });
    });
  });

  for (let i = 0; i < esc.length; i += 1000) {
    await prisma.energySourceConsumption.createMany({
      data: esc.slice(i, i + 1000).map((r) => ({
        cpe: r.cpe,
        hourTs: r.hourTs,
        source: r.source,
        kwh: r.kwh,
      })),
    });
  }

  console.log('Seed complete');
  process.exit(0);
})();
