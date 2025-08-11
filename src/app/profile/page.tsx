'use client';

import { useState } from 'react';

export default function Profile() {
  const [user] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
  });

  const getInitials = (firstName: string, lastName: string) =>
    `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <div className='min-h-screen bg-gray-50 p-6'>
      <div className='mx-auto max-w-2xl'>
        <div className='rounded-lg bg-white p-8 shadow-sm'>
          <div className='mb-8 text-center'>
            <h1 className='text-2xl font-bold text-gray-900'>User Profile</h1>
          </div>

          <div className='flex flex-col items-center space-y-6'>
            <div className='flex h-24 w-24 items-center justify-center rounded-full bg-blue-500 text-2xl font-bold text-white'>
              {getInitials(user.firstName, user.lastName)}
            </div>

            <div className='w-full space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  First Name
                </label>
                <div className='mt-1 rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900'>
                  {user.firstName}
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Last Name
                </label>
                <div className='mt-1 rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900'>
                  {user.lastName}
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700'>
                  Email Address
                </label>
                <div className='mt-1 rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-900'>
                  {user.email}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
