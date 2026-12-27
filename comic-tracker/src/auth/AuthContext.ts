import { createContext, useContext } from 'react'

export type AuthStatus = 'loading' | 'signedIn' | 'signedOut'

export type SignInError = 'credentials' | 'rateLimited' | 'network' | 'unknown'

export interface Auth {
  status: AuthStatus
  /** Resolves to null on success. */
  signIn: (email: string, password: string) => Promise<SignInError | null>
  /** Signs out this device only. Resolves to false if it failed. */
  signOut: () => Promise<boolean>
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth(): Auth {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
