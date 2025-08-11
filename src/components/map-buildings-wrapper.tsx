import dynamic from 'next/dynamic';

const MapBuildings = dynamic(() => import('./map-buildings-client'), {
  ssr: false,
  loading: () => (
    <div className='h-72 rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center'>
      <div className='text-gray-500'>Loading map...</div>
    </div>
  ),
});

export default MapBuildings;
