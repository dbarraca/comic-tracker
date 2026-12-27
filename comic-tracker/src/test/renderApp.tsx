import type { AuthError, Session } from '@supabase/supabase-js'
import { act, render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { vi } from 'vitest'
import { AuthProvider, type AuthClient } from '../auth/AuthProvider'
import { routes } from '../router'

type Start = 'loading' | 'signedIn' | 'signedOut'
type Listener = Parameters<AuthClient['auth']['onAuthStateChange']>[0]

const session = {} as Session

/** Renders the real routes at a path, backed by a fake Supabase client. */
export function renderApp(path: string, start: Start) {
  let listener: Listener | undefined

  const setSession = (next: Session | null) =>
    listener?.(next ? 'SIGNED_IN' : 'SIGNED_OUT', next)

  const signInWithPassword = vi.fn(
    async (): Promise<{ error: AuthError | null }> => {
      setSession(session)
      return { error: null }
    },
  )
  const signOut = vi.fn(async (): Promise<{ error: AuthError | null }> => {
    setSession(null)
    return { error: null }
  })

  const client = {
    auth: {
      onAuthStateChange(callback: Listener) {
        listener = callback
        if (start !== 'loading') {
          callback('INITIAL_SESSION', start === 'signedIn' ? session : null)
        }
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      },
      signInWithPassword,
      signOut,
    },
  } as unknown as AuthClient

  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AuthProvider client={client}>
      <RouterProvider router={router} />
    </AuthProvider>,
  )

  return {
    router,
    signInWithPassword,
    signOut,
    /** Simulates a session change from outside the page, such as another tab. */
    changeSession: (signedIn: boolean) =>
      act(async () => setSession(signedIn ? session : null)),
  }
}
