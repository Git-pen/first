import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import type { NextAuthOptions } from 'next-auth';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

async function backendAuth(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body),
    credentials: 'include'
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || 'Authentication failed');
  }
  return data.data ?? data;
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt'
  },
  pages: {
    signIn: '/login'
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Missing credentials');
        }
        const result = await backendAuth('/auth/login', {
          email: credentials.email,
          password: credentials.password
        });
        return {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          image: result.user.avatar,
          token: result.token,
          role: result.user.role
        };
      }
    }),
    GoogleProvider({
      clientId: process.env.NEXTAUTH_GOOGLE_ID || '',
      clientSecret: process.env.NEXTAUTH_GOOGLE_SECRET || ''
    }),
    GitHubProvider({
      clientId: process.env.NEXTAUTH_GITHUB_ID || '',
      clientSecret: process.env.NEXTAUTH_GITHUB_SECRET || ''
    })
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role ?? 'USER';
        token.accessToken = (user as any).token ?? token.accessToken;
      }

      if (account && account.type === 'oauth') {
        const profile = {
          name: token.name || '',
          email: token.email || '',
          avatar: token.picture || '',
          provider: account.provider
        };

        try {
          const result = await backendAuth('/auth/oauth', profile);
          token.accessToken = result.token;
          token.role = result.user.role;
          token.id = result.user.id;
        } catch (error) {
          console.error('OAuth sync failed', error);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) || 'USER';
        (session as any).accessToken = token.accessToken;
      }
      return session;
    }
  }
};
