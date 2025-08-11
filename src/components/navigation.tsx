'use client';

import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className='bg-white shadow-sm'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex h-16 justify-between'>
          <div className='flex'>
            <div className='flex flex-shrink-0 items-center'>
              <h1 className='text-xl font-bold text-gray-900'>
                Energy Dashboard
              </h1>
            </div>
          </div>
          <div className='flex items-center space-x-4'>
            <Link
              href='/dashboard'
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                pathname === '/dashboard'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Dashboard
            </Link>
            <Link
              href='/profile'
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                pathname === '/profile'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Profile
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className='rounded-md px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700'
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
