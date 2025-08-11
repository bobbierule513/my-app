'use client';

import { PropsWithChildren } from 'react';

import { SessionProvider } from 'next-auth/react';

import QueryProvider from './query-provider';

export default function AppProviders({ children }: PropsWithChildren) {
  return (
    <SessionProvider>
      <QueryProvider>{children}</QueryProvider>
    </SessionProvider>
  );
}
