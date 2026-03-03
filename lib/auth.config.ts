import type { NextAuthConfig } from 'next-auth'

export const authConfig = {
  providers: [],

  pages: {
    signIn: '/admin-routes/login',
  },

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = user.role
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as any
      }
      return session
    },
  },

  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60,
  },
} satisfies NextAuthConfig