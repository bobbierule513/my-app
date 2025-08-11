import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { ROUTES } from '@/lib/constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const constructCallbackUrl = (urlString: string) => {
  const url = new URL(urlString);
  return url.searchParams.get('callbackUrl') || ROUTES.HOME;
};
