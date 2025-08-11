/* eslint-disable @typescript-eslint/no-explicit-any */
import { Session } from 'next-auth';
import { getServerSession } from 'next-auth/next';
import CredentialsProvider from 'next-auth/providers/credentials';

import { ENV } from '@/lib/config';

const options = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {},
      async authorize(credentials: any) {
        // Accept any email and password combination
        if (credentials?.email && credentials?.password) {
          return {
            id: '1',
            email: credentials.email,
            name: credentials.email.split('@')[0],
          };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt' as const,
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
  secret: ENV.NEXTAUTH_SECRET,
  callbacks: {
    async redirect({ url }: { url: string }) {
      return url;
    },
    async jwt({ token, user, trigger, session, account }: any) {
      if (account) {
        return { ...token, ...user };
      }

      if (trigger === 'update') {
        return { ...token, ...user, ...session };
      }

      return { ...token, ...user };
    },
    async session({ session, token }: any) {
      session = token as any;
      return session;
    },
  },
};

function auth(): Promise<Session | null> {
  return getServerSession(options);
}

export { auth, options };
