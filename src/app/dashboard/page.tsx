'use client';

import { useState } from 'react';

import Chart15Min from '@/components/chart-15min';
import ChartDaily from '@/components/chart-daily';
import ChartEnergyBreakdown from '@/components/chart-energy-breakdown';
import ChartMonthly from '@/components/chart-monthly';
import MapBuildings from '@/components/map-buildings-wrapper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Dashboard() {
  const [selectedYear, setSelectedYear] = useState(2021);
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedCpe, setSelectedCpe] = useState<string>();

  const handleBuildingSelect = (cpe: string) => {
    setSelectedCpe(cpe);
  };

  const handleMonthSelect = (month: number) => {
    setSelectedMonth(month);
  };

  const handleDaySelect = (day: number) => {
    setSelectedDay(day);
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6'>
      <div className='mx-auto max-w-7xl'>
        {/* Header Section */}
        <div className='mb-8'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-3xl font-bold text-gray-900'>
                Energy Consumption Overview
              </h1>
              <p className='mt-2 text-gray-600'>
                Monitor energy consumption and building performance in real-time
              </p>
            </div>
            <div className='flex items-center gap-2'>
              <Badge
                variant='secondary'
                className='bg-green-100 text-green-800'
              >
                Live Data
              </Badge>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className='mb-8'>
          <Card>
            <CardContent className='p-6'>
              <div className='flex flex-wrap items-center gap-6'>
                <div className='flex-1 min-w-[200px]'>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Year
                  </label>
                  <Select
                    value={String(selectedYear)}
                    onValueChange={(value) => setSelectedYear(Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='2021'>2021</SelectItem>
                      <SelectItem value='2022'>2022</SelectItem>
                      <SelectItem value='2023'>2023</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {selectedCpe && (
                  <div className='flex-1 min-w-[200px]'>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Selected Building
                    </label>
                    <div className='flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md'>
                      <div className='w-3 h-3 bg-blue-500 rounded-full'></div>
                      <span className='text-sm font-medium text-blue-900'>
                        {selectedCpe}
                      </span>
                    </div>
                  </div>
                )}
                <div className='flex items-end'>
                  <Button
                    variant='outline'
                    onClick={() => setSelectedCpe(undefined)}
                    disabled={!selectedCpe}
                  >
                    Clear Selection
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Grid */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
          {/* Building Locations */}
          <Card className='overflow-hidden'>
            <CardHeader className='pb-4'>
              <CardTitle className='flex items-center gap-2'>
                <div className='w-2 h-2 bg-blue-500 rounded-full'></div>
                Building Locations
              </CardTitle>
              <CardDescription>
                Interactive map showing building locations and energy
                consumption
              </CardDescription>
            </CardHeader>
            <CardContent className='p-0'>
              <MapBuildings onPick={handleBuildingSelect} />
            </CardContent>
          </Card>

          {/* Energy Source Breakdown */}
          <Card>
            <CardHeader className='pb-4'>
              <CardTitle className='flex items-center gap-2'>
                <div className='w-2 h-2 bg-green-500 rounded-full'></div>
                Energy Source Breakdown
              </CardTitle>
              <CardDescription>
                Distribution of renewable vs non-renewable energy sources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartEnergyBreakdown
                year={selectedYear}
                month={selectedMonth}
                day={selectedDay}
                cpe={selectedCpe}
                agg='monthly'
              />
            </CardContent>
          </Card>

          {/* Monthly Energy Consumption */}
          <Card>
            <CardHeader className='pb-4'>
              <CardTitle className='flex items-center gap-2'>
                <div className='w-2 h-2 bg-purple-500 rounded-full'></div>
                Monthly Energy Consumption
              </CardTitle>
              <CardDescription>
                Monthly aggregated energy consumption data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartMonthly
                year={selectedYear}
                cpe={selectedCpe}
                onSelectMonth={handleMonthSelect}
              />
            </CardContent>
          </Card>

          {/* Daily Energy Consumption */}
          <Card>
            <CardHeader className='pb-4'>
              <CardTitle className='flex items-center gap-2'>
                <div className='w-2 h-2 bg-amber-500 rounded-full'></div>
                Daily Energy Consumption
              </CardTitle>
              <CardDescription>
                Daily energy consumption for selected month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartDaily
                year={selectedYear}
                month={selectedMonth}
                cpe={selectedCpe}
                onSelectDay={handleDaySelect}
              />
            </CardContent>
          </Card>
        </div>

        {/* 15-Minute Chart - Full Width */}
        {selectedCpe && (
          <Card>
            <CardHeader className='pb-4'>
              <CardTitle className='flex items-center gap-2'>
                <div className='w-2 h-2 bg-red-500 rounded-full'></div>
                15-Minute Energy Consumption
              </CardTitle>
              <CardDescription>
                Detailed time-series data at 15-minute intervals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Chart15Min
                year={selectedYear}
                month={selectedMonth}
                day={selectedDay}
                cpe={selectedCpe}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
