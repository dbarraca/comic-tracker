import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  isAuthApiError,
  isAuthRetryableFetchError,
  type SupabaseClient,
} from '@supabase/supabase-js'
import {
  AuthContext,
  type Auth,
  type AuthStatus,
  type SignInError,
} from './AuthContext'

export interface AuthClient {
  auth: Pick<
    SupabaseClient['auth'],
    'onAuthStateChange' | 'signInWithPassword' | 'signOut'
  >
}

function toSignInError(error: unknown): SignInError {
  if (isAuthRetryableFetchError(error)) return 'network'
  if (isAuthApiError(error)) {
    if (error.code === 'invalid_credentials') return 'credentials'
    if (error.status === 429) return 'rateLimited'
    if (error.status >= 500) return 'network'
  }
  return 'unknown'
}

interface AuthProviderProps {
  client: AuthClient
  children: ReactNode
}

export function AuthProvider({ client, children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    // Fires once with the stored session, then on every change, including other tabs
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? 'signedIn' : 'signedOut')
    })
    return () => data.subscription.unsubscribe()
  }, [client])

  const auth = useMemo<Auth>(
    () => ({
      status,
      async signIn(email, password) {
        try {
          const { error } = await client.auth.signInWithPassword({
            email,
            password,
          })
          return error ? toSignInError(error) : null
        } catch (error) {
          return toSignInError(error)
        }
      },
      async signOut() {
        try {
          // Supabase's default scope signs out every device
          const { error } = await client.auth.signOut({ scope: 'local' })
          return !error
        } catch {
          return false
        }
      },
    }),
    [client, status],
  )

  return <AuthContext value={auth}>{children}</AuthContext>
}
