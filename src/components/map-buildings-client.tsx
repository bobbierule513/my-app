'use client';

import { useEffect, useState } from 'react';

// Import CSS
import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';

export default function MapBuildingsClient({
  onPick,
}: {
  onPick: (_cpe: string) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/buildings')
      .then((r) => r.json())
      .then((d) => setItems(d.data));
  }, []);

  const scale = (x: number) => Math.max(8, Math.sqrt(x) / 8); // improved visual scaling

  return (
    <div className='h-72 rounded-2xl overflow-hidden'>
      <MapContainer
        center={[39.5, -8]}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
        {items.map((b) => (
          <CircleMarker
            key={b.cpe}
            center={[b.lat, b.lon]}
            radius={scale(b.annualKwh)}
            pathOptions={{
              fillColor: '#3b82f6',
              color: '#1d4ed8',
              weight: 2,
              opacity: 0.8,
              fillOpacity: 0.6,
            }}
            eventHandlers={{ click: () => onPick(b.cpe) }}
          >
            <Tooltip>
              <div className='text-sm'>
                <div className='font-medium text-gray-900'>{b.name}</div>
                <div className='text-gray-600'>{b.fullAddress}</div>
                <div className='text-gray-500'>Area: {b.totalArea} m²</div>
                <div className='text-blue-600 font-medium'>
                  Annual: {b.annualKwh.toLocaleString()} kWh
                </div>
              </div>
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
