import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { ROUTES } from '@/lib/constants';

export default function NotFound() {
  return (
    <div className='flex flex-col items-center justify-center h-screen gap-4 text-center'>
      <p className='text-primary text-8xl'>ERROR 404</p>
      <p className='text-3xl'>This page is outside of the universe</p>
      <p className='text-xl'>
        The page you are looking for does not exist or has been moved. Please
        return to our homepage.
      </p>
      <Button asChild className='rounded-full'>
        <Link href={ROUTES.HOME}>Go to home</Link>
      </Button>
    </div>
  );
}
